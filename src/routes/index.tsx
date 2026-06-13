import { useState } from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { Pencil, Trash2 } from 'lucide-react'
import { z } from 'zod'
import { getAllDomains } from '#/repositories/domain-repository'
import DomainModal from '#/components/DomainModal'
import ConfirmModal from '#/components/ConfirmModal'
import { deleteDomainFn } from '#/server/domains'

// Server boundary: keeps the repository (and better-sqlite3) on the server.
const fetchDomains = createServerFn({ method: 'GET' }).handler(async () => {
  return getAllDomains()
})

const searchSchema = z.object({
  modal: z.enum(['new', 'edit']).optional(),
  domainId: z.coerce.number().int().optional(),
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

function formatDate(value: Date | null) {
  return value ? dateFormatter.format(value) : '—'
}

function App() {
  const domains = Route.useLoaderData()
  const { modal, domainId } = Route.useSearch()
  const navigate = Route.useNavigate()
  const router = useRouter()

  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null)

  const handleCloseModal = () => {

    navigate({
      search: (prev) => {
        const { modal: _, domainId: __, ...rest } = prev
        return rest
      },
    })
  }

  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--sea-ink)]">Domény</h1>
        <p className="text-[var(--sea-ink-soft)] text-sm mt-1">Seznam všech domén a jejich záznamů.</p>
      </header>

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
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Doména</th>
                  <th className="px-6 py-3">Stav</th>
                  <th className="px-6 py-3">Typ</th>
                  <th className="px-6 py-3">Sériové č.</th>
                  <th className="px-6 py-3">Složka</th>
                  <th className="px-6 py-3">Přidáno</th>
                  <th className="px-6 py-3">Změněno</th>
                  <th className="px-6 py-3 text-right">Akce</th>
                </tr>
              </thead>
              <tbody>
                {domains.map((domain) => (
                  <tr
                    key={domain.id}
                    className="border-t border-[rgba(50,143,151,0.1)] hover:bg-[rgba(79,184,178,0.06)]"
                  >
                    <td className="px-6 py-3 text-[var(--sea-ink-soft)]">{domain.id}</td>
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
                ))}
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
