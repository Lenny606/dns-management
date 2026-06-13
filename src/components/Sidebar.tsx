import { Link } from '@tanstack/react-router'
import { Globe } from 'lucide-react'

export default function Sidebar() {
  return (
    <aside className="hidden h-screen w-64 flex-col border-r border-[var(--line)] bg-[var(--surface-strong)] backdrop-blur-xl md:flex">
      <div className="flex h-16 items-center border-b border-[var(--line)] px-6">
        <Link to="/" className="flex items-center gap-2.5 text-[var(--sea-ink)] hover:opacity-90 transition">
          {/* Logo Icon */}
          <svg className="w-8 h-8" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="sidebar-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--lagoon)" />
                <stop offset="100%" stopColor="var(--sea-ink)" />
              </linearGradient>
            </defs>
            <circle cx="16" cy="16" r="4" fill="url(#sidebar-logo-grad)" />
            <circle cx="16" cy="16" r="9" stroke="url(#sidebar-logo-grad)" strokeWidth="1.5" strokeDasharray="2 2" />
            <circle cx="16" cy="16" r="13" stroke="url(#sidebar-logo-grad)" strokeWidth="2" />
            <circle cx="16" cy="3" r="2" fill="var(--lagoon)" />
            <circle cx="16" cy="29" r="2" fill="var(--lagoon)" />
            <circle cx="3" cy="16" r="2" fill="var(--lagoon)" />
            <circle cx="29" cy="16" r="2" fill="var(--lagoon)" />
          </svg>
          {/* Logo Text */}
          <span className="font-extrabold tracking-tight text-lg">
            DNS<span className="text-[var(--lagoon-deep)] font-medium">Manager</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1.5 p-4">
        <Link
          to="/"
          activeProps={{
            className: 'bg-[rgba(79,184,178,0.12)] text-[var(--sea-ink)] border-[rgba(79,184,178,0.28)]',
          }}
          inactiveProps={{
            className: 'text-[var(--sea-ink-soft)] hover:bg-[rgba(23,58,64,0.05)] border-transparent',
          }}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold border transition"
        >
          <Globe size={18} className="text-[var(--lagoon-deep)]" />
          <span>DNS</span>
        </Link>
      </nav>
    </aside>
  )
}


