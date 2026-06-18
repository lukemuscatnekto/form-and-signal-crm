import { Menu, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useUIStore } from '@/stores/useUIStore'

interface HeaderProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen)
  const setSearchOpen = useUIStore((s) => s.setSearchOpen)
  const openModal = useUIStore((s) => s.openModal)

  return (
    <header className="flex items-center justify-between gap-4 px-4 lg:px-8 py-4 border-b border-border bg-canvas/50 backdrop-blur-sm sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <Button
          variant="icon"
          size="sm"
          className="lg:hidden"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="heading-section">{title}</h1>
          {subtitle && <p className="text-sm text-ink-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSearchOpen(true)}
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </Button>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="h-4 w-4" />}
          onClick={() => openModal('add-lead')}
        >
          <span className="hidden sm:inline">New Lead</span>
        </Button>
        {actions}
      </div>
    </header>
  )
}
