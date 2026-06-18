import { cn } from '@/lib/utils'

interface TabsProps {
  tabs: { id: string; label: string }[]
  active: string
  onChange: (id: string) => void
  variant?: 'default' | 'pills'
  className?: string
}

export function Tabs({ tabs, active, onChange, variant = 'default', className }: TabsProps) {
  return (
    <div
      className={cn(
        'flex gap-1',
        variant === 'default' && 'border-b border-border',
        variant === 'pills' && 'bg-surface-muted p-1 rounded-[var(--radius-md)]',
        className
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'px-4 py-2 text-sm font-medium transition-colors duration-200',
            variant === 'default' && 'border-b-2 -mb-px',
            variant === 'pills' && 'rounded-[var(--radius-sm)]',
            active === tab.id
              ? variant === 'default'
                ? 'text-accent border-accent'
                : 'bg-surface text-ink shadow-sm'
              : variant === 'default'
                ? 'text-ink-muted border-transparent hover:text-ink'
                : 'text-ink-muted hover:text-ink'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
