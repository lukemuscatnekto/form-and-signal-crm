import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, Kanban, FolderKanban, Building2,
  Image, Euro, MessageCircle, Settings, X,
} from 'lucide-react'
import { useUIStore } from '@/stores/useUIStore'
import { cn } from '@/lib/utils'

const mobileNavItems = [
  { path: '/', label: 'Home', icon: LayoutDashboard },
  { path: '/leads', label: 'Leads', icon: Users },
  { path: '/pipeline', label: 'Pipeline', icon: Kanban },
  { path: '/projects', label: 'Projects', icon: FolderKanban },
  { path: '/settings', label: 'More', icon: Settings },
]

const moreItems = [
  { path: '/clients', label: 'Clients', icon: Building2 },
  { path: '/content', label: 'Content', icon: Image },
  { path: '/finances', label: 'Finances', icon: Euro },
  { path: '/outreach', label: 'Outreach', icon: MessageCircle },
]

export function MobileNav() {
  const mobileNavOpen = useUIStore((s) => s.mobileNavOpen)
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen)

  return (
    <>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border safe-area-pb">
        <div className="flex items-center justify-around py-2">
          {mobileNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs transition-colors',
                  isActive ? 'text-accent' : 'text-ink-muted'
                )
              }
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <AnimatePresence>
        {mobileNavOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-canvas/80 backdrop-blur-sm"
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3 }}
              className="absolute left-0 top-0 h-full w-72 bg-surface border-r border-border p-4"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="font-semibold text-ink">FORM & SIGNAL</p>
                  <p className="text-xs text-ink-soft">CRM</p>
                </div>
                <button onClick={() => setMobileNavOpen(false)} className="p-2 text-ink-muted">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-1">
                {[...mobileNavItems.filter((i) => i.path !== '/settings'), ...moreItems].map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-sm)] text-sm',
                        isActive ? 'bg-accent/10 text-accent' : 'text-ink-muted'
                      )
                    }
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
