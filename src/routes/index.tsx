import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--sea-ink)]">Dashboard Overview</h1>
        <p className="text-[var(--sea-ink-soft)] text-sm mt-1">Welcome back, John! Here's what's happening with your domains.</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[
          { title: 'Total Domains', value: '42', change: '+2', icon: 'Globe' },
          { title: 'DNS Requests', value: '1.2M', change: '+12%', icon: 'Activity' },
          { title: 'Active Alerts', value: '0', change: '-4', icon: 'ShieldCheck' },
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
              <span className={`text-xs font-semibold ${stat.change.startsWith('+') ? 'text-green-600' : 'text-blue-600'}`}>
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      <section className="mt-8 island-shell rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <p className="island-kicker mb-3">Next Step</p>
        <h2 className="display-title mb-5 max-w-3xl text-3xl font-bold tracking-tight text-[var(--sea-ink)]">
          Manage your DNS with AI precision.
        </h2>
        <p className="mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)]">
          Our new AI Assistant can help you analyze records, suggest optimizations, and even automate updates safely.
        </p>
        <a
          href="/ai"
          className="rounded-full border border-[rgba(50,143,151,0.3)] bg-[rgba(79,184,178,0.14)] px-6 py-3 text-sm font-semibold text-[var(--lagoon-deep)] no-underline transition hover:-translate-y-0.5 hover:bg-[rgba(79,184,178,0.24)]"
        >
          Open AI Assistant
        </a>
      </section>
    </div>
  )
}
