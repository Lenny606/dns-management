import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'

export default function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center border-b border-[var(--line)] bg-[var(--header-bg)] px-4 backdrop-blur-lg md:px-6">
      <Link to="/" className="flex items-center gap-2.5 text-[var(--sea-ink)] hover:opacity-90 transition md:hidden">
        {/* Logo Icon */}
        <svg className="w-8 h-8" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--lagoon)" />
              <stop offset="100%" stopColor="var(--sea-ink)" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="4" fill="url(#logo-grad)" />
          <circle cx="16" cy="16" r="9" stroke="url(#logo-grad)" strokeWidth="1.5" strokeDasharray="2 2" />
          <circle cx="16" cy="16" r="13" stroke="url(#logo-grad)" strokeWidth="2" />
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

      <div className="ml-auto flex items-center gap-3">
        <Link
          to="/"
          search={{ modal: 'new' }}
          className="flex items-center gap-2 rounded-full bg-[var(--lagoon)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--lagoon-deep)]"
        >
          <Plus size={16} />
          <span>Přidat doménu</span>
        </Link>
      </div>
    </header>
  )
}

