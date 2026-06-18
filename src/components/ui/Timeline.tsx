import { formatRelativeTime } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface TimelineItem {
  id: string
  content: string
  timestamp: string
  color?: 'accent' | 'success' | 'warning' | 'danger' | 'neutral'
}

interface TimelineProps {
  items: TimelineItem[]
  className?: string
}

export function Timeline({ items, className }: TimelineProps) {
  const dotColors = {
    accent: 'bg-accent',
    success: 'bg-emerald-400',
    warning: 'bg-amber-400',
    danger: 'bg-red-400',
    neutral: 'bg-ink-muted',
  }

  return (
    <div className={cn('space-y-0', className)}>
      {items.map((item, i) => (
        <div key={item.id} className="flex gap-3 pb-4 relative">
          {i < items.length - 1 && (
            <div className="absolute left-[7px] top-4 bottom-0 w-px bg-border" />
          )}
          <div
            className={cn(
              'h-3.5 w-3.5 rounded-full shrink-0 mt-0.5 ring-4 ring-surface',
              dotColors[item.color ?? 'accent']
            )}
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-ink">{item.content}</p>
            <p className="text-xs text-ink-soft mt-0.5">{formatRelativeTime(item.timestamp)}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
