import { Link } from '@tanstack/react-router'
import { LayoutDashboard, Settings, Users, FileText, Bot } from 'lucide-react'

export default function Sidebar() {
  const menuItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/ai', label: 'AI Assistant', icon: Bot },
    { to: '/about', label: 'Reports', icon: FileText },
    { to: '#', label: 'Users', icon: Users },
    { to: '#', label: 'Settings', icon: Settings },
  ]

  return (
    <aside className="hidden h-screen w-64 flex-col border-r border-[var(--line)] bg-[var(--surface-strong)] backdrop-blur-xl md:flex">
      <div className="flex h-16 items-center border-b border-[var(--line)] px-6">
        <Link to="/" className="flex items-center gap-2 font-bold tracking-tight text-[var(--sea-ink)]">
          <div className="h-8 w-8 rounded-lg bg-[linear-gradient(135deg,#56c6be,#2f6a4a)] shadow-sm" />
          <span>DNS Admin</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {menuItems.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[var(--sea-ink-soft)] transition-colors hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)]"
            activeProps={{
              className: 'bg-[var(--lagoon)]/10 text-[var(--lagoon-deep)] shadow-sm !text-[var(--lagoon-deep)]',
            }}
          >
            <item.icon size={18} />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-[var(--line)] p-4">
        <div className="rounded-xl bg-[var(--chip-bg)] p-3 text-xs shadow-sm border border-[var(--chip-line)]">
          <p className="font-semibold text-[var(--palm)]">Pro Plan</p>
          <p className="mt-1 text-[var(--sea-ink-soft)]">Manage unlimited domains with AI insights.</p>
        </div>
      </div>
    </aside>
  )
}
