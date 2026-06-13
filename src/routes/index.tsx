import { useState } from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { Pencil, Trash2, ArrowUpDown, ArrowUp, ArrowDown, AlertTriangle, X } from 'lucide-react'
import { z } from 'zod'
import { getAllDomains } from '#/repositories/domain-repository'
import { getActiveReminders } from '#/repositories/reminder-repository'
import DomainModal from '#/components/DomainModal'
import ConfirmModal from '#/components/ConfirmModal'
import { deleteDomainFn } from '#/server/domains'
import { dismissReminderFn } from '#/server/reminders'

// Server boundary: keeps the repository (and better-sqlite3) on the server.
const fetchDomains = createServerFn({ method: 'GET' }).handler(async () => {
  const [domains, reminders] = await Promise.all([getAllDomains(), getActiveReminders()])
  return { domains, reminders }
})

const searchSchema = z.object({
  modal: z.enum(['new', 'edit']).optional(),
  domainId: z.coerce.number().int().optional(),
  sortBy: z.enum(['name', 'createdAt', 'updatedAt', 'expiresAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
})

export const Route = createFileRoute('/')({
  component: App,
  validateSearch: (search) => searchSchema.parse(search),
  loader: () => fetchDomains(),
})

const dateFormatter = new Intl.DateTimeFormat('cs-CZ', {
  dateStyle: 'short',
  timeStyle: 'short',
})

function formatDate(value: Date | null | string) {
  if (!value) return '—'
  const dateObj = typeof value === 'string' ? new Date(value) : value
  return dateFormatter.format(dateObj)
}

function App() {
  const { domains, reminders } = Route.useLoaderData()
  const { modal, domainId, sortBy, sortOrder } = Route.useSearch()
  const navigate = Route.useNavigate()
  const router = useRouter()

  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null)

  // domainId -> reminder level ('expired' wins over 'soon'), to color the Expirace cell.
  const reminderLevelByDomain = new Map<number, 'soon' | 'expired'>()
  for (const reminder of reminders) {
    const existing = reminderLevelByDomain.get(reminder.domainId)
    if (existing !== 'expired') reminderLevelByDomain.set(reminder.domainId, reminder.level)
  }

  const handleDismissReminder = async (id: number) => {
    await dismissReminderFn({ data: id })
    await router.invalidate()
  }

  const handleCloseModal = () => {
    navigate({
      search: (prev) => {
        const { modal: _, domainId: __, ...rest } = prev
        return rest
      },
    })
  }

  const handleSort = (field: 'name' | 'createdAt' | 'updatedAt' | 'expiresAt') => {
    navigate({
      search: (prev) => {
        if (prev.sortBy === field) {
          if (prev.sortOrder === 'asc') {
            return { ...prev, sortOrder: 'desc' }
          } else {
            const { sortBy: _, sortOrder: __, ...rest } = prev
            return rest
          }
        }
        return { ...prev, sortBy: field, sortOrder: 'asc' }
      },
    })
  }

  const renderSortHeader = (field: 'name' | 'createdAt' | 'updatedAt' | 'expiresAt', label: string) => {
    const isSorted = sortBy === field
    return (
      <th
        onClick={() => handleSort(field)}
        className="px-6 py-3 cursor-pointer select-none hover:bg-[rgba(79,184,178,0.08)] text-[var(--sea-ink)] transition-colors group"
      >
        <div className="flex items-center gap-1.5">
          <span>{label}</span>
          <span className="inline-flex text-[var(--sea-ink-soft)] transition-colors group-hover:text-[var(--sea-ink)]">
            {isSorted ? (
              sortOrder === 'asc' ? (
                <ArrowUp size={14} className="text-[var(--lagoon-deep)]" />
              ) : (
                <ArrowDown size={14} className="text-[var(--lagoon-deep)]" />
              )
            ) : (
              <ArrowUpDown size={14} className="opacity-40 group-hover:opacity-100" />
            )}
          </span>
        </div>
      </th>
    )
  }

  // Sort domains in-memory
  const sortedDomains = [...domains].sort((a, b) => {
    if (!sortBy) return 0 // Default order (by name from server loader)

    const valA = a[sortBy]
    const valB = b[sortBy]

    // Handle null/undefined values (specifically expiresAt)
    if (valA === null || valA === undefined) return sortOrder === 'asc' ? 1 : -1
    if (valB === null || valB === undefined) return sortOrder === 'asc' ? -1 : 1

    if (valA instanceof Date && valB instanceof Date) {
      const timeA = valA.getTime()
      const timeB = valB.getTime()
      return sortOrder === 'desc' ? timeB - timeA : timeA - timeB
    }

    if (typeof valA === 'string' && typeof valB === 'string') {
      return sortOrder === 'desc'
        ? valB.localeCompare(valA)
        : valA.localeCompare(valB)
    }

    return 0
  })

  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--sea-ink)]">Domény</h1>
        <p className="text-[var(--sea-ink-soft)] text-sm mt-1">Seznam všech domén a jejich záznamů.</p>
      </header>

      {reminders.length > 0 && (
        <div className="mb-6 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-2 text-amber-800">
            <AlertTriangle size={18} />
            <h2 className="text-sm font-bold">Platnost domén ({reminders.length})</h2>
          </div>
          <ul className="space-y-1.5">
            {reminders.map((reminder) => {
              const expired = reminder.level === 'expired'
              return (
                <li
                  key={reminder.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <button
                    type="button"
                    onClick={() =>
                      navigate({
                        search: (prev) => ({ ...prev, modal: 'edit', domainId: reminder.domainId }),
                      })
                    }
                    className="flex items-center gap-2 text-left text-[var(--sea-ink)] hover:underline"
                  >
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        expired ? 'bg-red-500/12 text-red-700' : 'bg-amber-400/20 text-amber-800'
                      }`}
                    >
                      {expired ? 'expirovalo' : 'brzy expiruje'}
                    </span>
                    <span className="font-medium">{reminder.domain?.name}</span>
                    <span className="text-[var(--sea-ink-soft)]">
                      {reminder.domain?.expiresAt ? `· ${formatDate(reminder.domain.expiresAt)}` : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Zavřít upozornění"
                    title="Zavřít"
                    onClick={() => handleDismissReminder(reminder.id)}
                    className="rounded-lg p-1.5 text-amber-700/70 transition hover:bg-amber-200/50 hover:text-amber-900"
                  >
                    <X size={15} />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <section className="island-shell rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(50,143,151,0.12)]">
          <h2 className="text-lg font-bold tracking-tight text-[var(--sea-ink)]">Seznam domén</h2>
          <span className="text-xs font-semibold text-[var(--sea-ink-soft)]">{domains.length} celkem</span>
        </div>

        {domains.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-[var(--sea-ink-soft)]">
            Žádné domény.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="text-xs font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">
                  {renderSortHeader('name', 'Doména')}
                  <th className="px-6 py-3">Stav</th>
                  <th className="px-6 py-3">Typ</th>
                  <th className="px-6 py-3">Sériové č.</th>
                  <th className="px-6 py-3">Složka</th>
                  {renderSortHeader('expiresAt', 'Expirace')}
                  {renderSortHeader('createdAt', 'Přidáno')}
                  {renderSortHeader('updatedAt', 'Změněno')}
                  <th className="px-6 py-3 text-right">Akce</th>
                </tr>
              </thead>
              <tbody>
                {sortedDomains.map((domain) => {
                  const reminderLevel = reminderLevelByDomain.get(domain.id)
                  return (
                    <tr
                      key={domain.id}
                      className="border-t border-[rgba(50,143,151,0.1)] hover:bg-[rgba(79,184,178,0.06)]"
                    >
                      <td className="px-6 py-3 font-medium text-[var(--sea-ink)]">{domain.name}</td>
                      <td className="px-6 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            domain.status === 'active'
                              ? 'bg-green-500/12 text-green-700'
                              : 'bg-[rgba(23,58,64,0.08)] text-[var(--sea-ink-soft)]'
                          }`}
                        >
                          {domain.status === 'active' ? 'aktivní' : 'neaktivní'}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <span className="rounded-full bg-[rgba(79,184,178,0.14)] px-2.5 py-1 text-xs font-semibold text-[var(--lagoon-deep)]">
                          {domain.type === 'primary' ? 'primární' : 'sekundární'}
                        </span>
                      </td>
                      <td className="px-6 py-3 font-mono text-[var(--sea-ink)]">{domain.serial}</td>
                      <td className="px-6 py-3 text-[var(--sea-ink-soft)]">{domain.folder ?? '—'}</td>
                      <td className="px-6 py-3 text-[var(--sea-ink-soft)]">
                        {domain.expiresAt ? (
                          <span
                            className={
                              reminderLevel === 'expired'
                                ? 'font-semibold text-red-600'
                                : reminderLevel === 'soon'
                                  ? 'font-semibold text-amber-700'
                                  : ''
                            }
                          >
                            {formatDate(domain.expiresAt)}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-6 py-3 text-[var(--sea-ink-soft)]">{formatDate(domain.createdAt)}</td>
                      <td className="px-6 py-3 text-[var(--sea-ink-soft)]">{formatDate(domain.updatedAt)}</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            aria-label="Upravit"
                            title="Upravit"
                            onClick={() => {
                              navigate({
                                search: (prev) => ({
                                  ...prev,
                                  modal: 'edit',
                                  domainId: domain.id,
                                }),
                              })
                            }}
                            className="rounded-lg p-2 text-[var(--sea-ink-soft)] transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--lagoon-deep)]"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            aria-label="Smazat"
                            title="Smazat"
                            onClick={() => {
                              setDeleteTarget({ id: domain.id, name: domain.name })
                            }}
                            className="rounded-lg p-2 text-[var(--sea-ink-soft)] transition hover:bg-red-500/10 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal && (
        <DomainModal
          mode={modal}
          domainId={domainId}
          onClose={handleCloseModal}
        />
      )}

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Smazat doménu"
        message={`Opravdu chcete smazat doménu ${deleteTarget?.name}? Tato akce je nevratná.`}
        confirmLabel="Smazat"
        cancelLabel="Zrušit"
        isDanger={true}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteDomainFn({ data: deleteTarget.id })
            await router.invalidate()
          }
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
