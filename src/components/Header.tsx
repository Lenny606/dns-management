import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'

export default function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center border-b border-[var(--line)] bg-[var(--header-bg)] px-4 backdrop-blur-lg md:px-6">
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

