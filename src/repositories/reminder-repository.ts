import { and, eq, inArray, isNull } from 'drizzle-orm'
import { db } from '#/db'
import { domainReminders } from '#/db/schema'

const DAY_MS = 24 * 60 * 60 * 1000

export type ReminderLevel = 'soon' | 'expired'

/** Active (not dismissed) reminders, each with its domain's name + expiry. */
export async function getActiveReminders() {
  return db.query.domainReminders.findMany({
    where: isNull(domainReminders.dismissedAt),
    with: {
      domain: { columns: { id: true, name: true, expiresAt: true } },
    },
    orderBy: (reminder, { asc }) => [asc(reminder.createdAt)],
  })
}

export type ActiveReminder = Awaited<ReturnType<typeof getActiveReminders>>[number]

/** Marks a reminder as dismissed (no-op if already dismissed). */
export async function dismissReminder(id: number) {
  const [updated] = await db
    .update(domainReminders)
    .set({ dismissedAt: new Date() })
    .where(and(eq(domainReminders.id, id), isNull(domainReminders.dismissedAt)))
    .returning()
  return updated
}

/** Which reminder level (if any) a domain should currently have. */
function desiredLevel(expiresAt: Date | null, now: Date, leadDays: number): ReminderLevel | null {
  if (!expiresAt) return null
  const daysLeft = Math.ceil((expiresAt.getTime() - now.getTime()) / DAY_MS)
  if (daysLeft <= 0) return 'expired'
  if (daysLeft <= leadDays) return 'soon'
  return null
}

/**
 * Reconciles the reminders table with the current expiry state of all domains.
 * Idempotent: keeps at most one active reminder per domain (at the right level),
 * inserts missing ones and dismisses stale ones (e.g. after a domain is renewed
 * or moves from `soon` to `expired`).
 */
export async function syncDomainReminders(leadDays = 30, now = new Date()) {
  const allDomains = await db.query.domains.findMany({
    columns: { id: true, expiresAt: true },
  })
  const active = await db.query.domainReminders.findMany({
    where: isNull(domainReminders.dismissedAt),
  })

  const activeByDomain = new Map<number, typeof active>()
  for (const reminder of active) {
    const list = activeByDomain.get(reminder.domainId) ?? []
    list.push(reminder)
    activeByDomain.set(reminder.domainId, list)
  }

  const toInsert: { domainId: number; level: ReminderLevel }[] = []
  const toDismiss: number[] = []

  for (const domain of allDomains) {
    const desired = desiredLevel(domain.expiresAt, now, leadDays)
    const current = activeByDomain.get(domain.id) ?? []

    // Dismiss any active reminder that no longer matches the desired level.
    for (const reminder of current) {
      if (reminder.level !== desired) toDismiss.push(reminder.id)
    }

    // Create the desired reminder if it isn't already active.
    if (desired && !current.some((reminder) => reminder.level === desired)) {
      toInsert.push({ domainId: domain.id, level: desired })
    }
  }

  if (toDismiss.length > 0) {
    await db
      .update(domainReminders)
      .set({ dismissedAt: now })
      .where(inArray(domainReminders.id, toDismiss))
  }
  if (toInsert.length > 0) {
    await db.insert(domainReminders).values(toInsert)
  }

  return { created: toInsert.length, dismissed: toDismiss.length }
}
