import ThemeToggle from './ThemeToggle'
import { Bell, Search, User } from 'lucide-react'

export default function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center border-b border-[var(--line)] bg-[var(--header-bg)] px-4 backdrop-blur-lg md:px-6">
      <div className="flex flex-1 items-center gap-4">
        <div className="relative hidden w-full max-w-md md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sea-ink-soft)]" />
          <input
            type="search"
            placeholder="Search domains, records, or help..."
            className="h-10 w-full rounded-full border border-[var(--line)] bg-[var(--chip-bg)] pl-10 pr-4 text-sm outline-none focus:border-[var(--lagoon)] focus:ring-1 focus:ring-[var(--lagoon)]"
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <button className="rounded-full p-2 text-[var(--sea-ink-soft)] transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)]">
          <Bell size={20} />
        </button>
        <ThemeToggle />
        <div className="h-8 w-[1px] bg-[var(--line)] mx-1" />
        <button className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--chip-bg)] px-3 py-1.5 text-sm font-medium text-[var(--sea-ink)] shadow-sm transition hover:bg-[var(--link-bg-hover)]">
          <div className="h-6 w-6 rounded-full bg-[var(--lagoon)] flex items-center justify-center text-white">
            <User size={14} />
          </div>
          <span className="hidden sm:inline">John Doe</span>
        </button>
      </div>
    </header>
  )
}
