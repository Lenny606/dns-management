import cron from 'node-cron'
import { syncDomainReminders } from '#/repositories/reminder-repository'

// How many days before expiry a "soon" reminder is raised.
const LEAD_DAYS = 30
// Daily at 08:00.
const SCHEDULE = '0 8 * * *'

declare global {
  // eslint-disable-next-line no-var
  var __reminderCronStarted: boolean | undefined
}

async function runSync(trigger: string) {
  try {
    const result = await syncDomainReminders(LEAD_DAYS)
    console.log(`[reminder-cron] ${trigger} sync: +${result.created} created, -${result.dismissed} dismissed`)
  } catch (err) {
    console.error('[reminder-cron] sync failed:', err)
  }
}

/**
 * Registers the daily expiry-reminder cron job. Guarded by a global flag so it
 * runs exactly once per server process (safe across HMR / repeated imports).
 */
export function ensureReminderCron() {
  if (globalThis.__reminderCronStarted) return
  globalThis.__reminderCronStarted = true

  // Refresh reminders immediately on boot, then daily.
  void runSync('startup')
  cron.schedule(SCHEDULE, () => {
    void runSync('cron')
  })

  console.log(`[reminder-cron] scheduled "${SCHEDULE}" (lead ${LEAD_DAYS} days)`)
}
