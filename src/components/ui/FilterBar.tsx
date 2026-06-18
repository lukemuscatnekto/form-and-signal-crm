import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from './Badge'

interface FilterBarProps {
  filters: { key: string; label: string; value: string }[]
  onRemove: (key: string) => void
  onClearAll?: () => void
  className?: string
}

export function FilterBar({ filters, onRemove, onClearAll, className }: FilterBarProps) {
  if (filters.length === 0) return null

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {filters.map((f) => (
        <Badge key={f.key} variant="accent" className="gap-1 pr-1">
          {f.label}: {f.value}
          <button onClick={() => onRemove(f.key)} className="hover:opacity-70" aria-label="Remove filter">
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      {onClearAll && filters.length > 1 && (
        <button onClick={onClearAll} className="text-xs text-ink-muted hover:text-ink">
          Clear all
        </button>
      )}
    </div>
  )
}
