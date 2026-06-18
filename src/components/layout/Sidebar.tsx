import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, Kanban, FolderKanban, Building2,
  Image, Euro, MessageCircle, Settings, ChevronLeft,
} from 'lucide-react'
import { NAV_ITEMS } from '@/lib/constants'
import { useUIStore } from '@/stores/useUIStore'
import { cn } from '@/lib/utils'

const iconMap: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="h-5 w-5" />,
  Users: <Users className="h-5 w-5" />,
  Kanban: <Kanban className="h-5 w-5" />,
  FolderKanban: <FolderKanban className="h-5 w-5" />,
  Building2: <Building2 className="h-5 w-5" />,
  Image: <Image className="h-5 w-5" />,
  Euro: <Euro className="h-5 w-5" />,
  MessageCircle: <MessageCircle className="h-5 w-5" />,
  Settings: <Settings className="h-5 w-5" />,
}

export function Sidebar() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)

  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col h-screen bg-surface border-r border-border transition-all duration-300 shrink-0',
        sidebarOpen ? 'w-60' : 'w-[72px]'
      )}
    >
      <div className="flex items-center justify-between px-4 h-16 border-b border-border">
        {sidebarOpen && (
          <div>
            <p className="text-sm font-semibold text-ink tracking-tight">FORM & SIGNAL</p>
            <p className="text-xs text-ink-soft">CRM</p>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-[var(--radius-sm)] text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
          aria-label="Toggle sidebar"
        >
          <ChevronLeft className={cn('h-4 w-4 transition-transform', !sidebarOpen && 'rotate-180')} />
        </button>
      </div>
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto scrollbar-thin">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-sm)] text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-accent/10 text-accent'
                  : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
              )
            }
          >
            {iconMap[item.icon]}
            {sidebarOpen && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>
      {sidebarOpen && (
        <div className="px-4 py-4 border-t border-border">
          <p className="text-xs text-ink-soft">Malta · Digital Launch Studio</p>
        </div>
      )}
    </aside>
  )
}
