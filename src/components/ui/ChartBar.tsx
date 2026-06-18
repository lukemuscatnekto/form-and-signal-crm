import { cn } from '@/lib/utils'

interface ChartBarProps {
  data: { label: string; value: number }[]
  maxValue?: number
  className?: string
}

export function ChartBar({ data, maxValue, className }: ChartBarProps) {
  const max = maxValue ?? Math.max(...data.map((d) => d.value), 1)

  return (
    <div className={cn('flex items-end gap-2 h-32', className)}>
      {data.map((item) => {
        const height = Math.max(4, (item.value / max) * 100)
        return (
          <div key={item.label} className="flex-1 flex flex-col items-center gap-2">
            <div className="w-full flex items-end h-24">
              <div
                className={cn(
                  'w-full rounded-t-[var(--radius-sm)] transition-all duration-300',
                  item.value > 0 ? 'bg-accent' : 'bg-surface-muted'
                )}
                style={{ height: `${height}%` }}
                title={`${item.label}: ${item.value}`}
              />
            </div>
            <span className="text-xs text-ink-soft">{item.label}</span>
          </div>
        )
      })}
    </div>
  )
}
