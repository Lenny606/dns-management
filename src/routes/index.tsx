import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getAllDnsRecords } from '#/repositories/dns-record-repository'
import { getDashboardStats } from '#/repositories/dashboard-repository'
import { ThomasButton } from '#/components/ThomasButton'

// Server boundary: keeps the repository (and better-sqlite3) on the server,
// while the page/loader can call it isomorphically.
const fetchDashboardData = createServerFn({ method: 'GET' }).handler(async () => {
  const [records, stats] = await Promise.all([
    getAllDnsRecords(),
    getDashboardStats(),
  ])
  return { records, stats }
})

export const Route = createFileRoute('/')({
  component: App,
  loader: () => fetchDashboardData(),
})

function App() {
  const { records, stats } = Route.useLoaderData()

  return (
    <div className="p-4 md:p-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--sea-ink)]">Dashboard Overview</h1>
          <p className="text-[var(--sea-ink-soft)] text-sm mt-1">Welcome back, John! Here's what's happening with your domains.</p>
        </div>
        <ThomasButton 
          label="Add Record" 
          variant="primary" 
          onClick={() => console.log('Add record clicked')}
        />
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[
          { title: 'Total Domains', value: String(stats.totalDomains), change: '', icon: 'Globe' },
          { title: 'DNS Records', value: String(stats.totalRecords), change: '', icon: 'Activity' },
          { title: 'Active Alerts', value: String(stats.activeAlerts), change: '', icon: 'ShieldCheck' },
        ].map((stat) => (
          <div key={stat.title} className="island-shell rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">{stat.title}</span>
              <div className="h-8 w-8 rounded-full bg-[var(--lagoon)]/10 flex items-center justify-center text-[var(--lagoon-deep)]">
                {/* Fallback to simple circle for now */}
                <div className="h-2 w-2 rounded-full bg-current" />
              </div>
            </div>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold text-[var(--sea-ink)]">{stat.value}</span>
              {stat.change && (
                <span className={`text-xs font-semibold ${stat.change.startsWith('+') ? 'text-green-600' : 'text-blue-600'}`}>
                  {stat.change}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <section className="mt-8 island-shell rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(50,143,151,0.12)]">
          <h2 className="text-lg font-bold tracking-tight text-[var(--sea-ink)]">DNS Records</h2>
          <span className="text-xs font-semibold text-[var(--sea-ink-soft)]">{records.length} total</span>
        </div>

        {records.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-[var(--sea-ink-soft)]">
            No DNS records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs font-bold uppercase tracking-widest text-[var(--sea-ink-soft)]">
                  <th className="px-6 py-3">Domain</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Value</th>
                  <th className="px-6 py-3">TTL</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="border-t border-[rgba(50,143,151,0.1)] hover:bg-[rgba(79,184,178,0.06)]"
                  >
                    <td className="px-6 py-3 font-medium text-[var(--sea-ink)]">{record.domain}</td>
                    <td className="px-6 py-3">
                      <span className="rounded-full bg-[rgba(79,184,178,0.14)] px-2.5 py-1 text-xs font-semibold text-[var(--lagoon-deep)]">
                        {record.type}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-mono text-[var(--sea-ink)] break-all">{record.value}</td>
                    <td className="px-6 py-3 text-[var(--sea-ink-soft)]">{record.ttl}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}