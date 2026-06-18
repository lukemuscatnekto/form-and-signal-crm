import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: string | number
  trend?: number
  trendLabel?: string
  className?: string
}

export function StatCard({ icon, label, value, trend, trendLabel, className }: StatCardProps) {
  const isPositive = trend !== undefined && trend >= 0

  return (
    <div className={cn('card-soft p-4 flex flex-col gap-3', className)}>
      <div className="flex items-center justify-between">
        <div className="p-2 rounded-[var(--radius-sm)] bg-accent/10 text-accent">{icon}</div>
        {trend !== undefined && (
          <div
            className={cn(
              'flex items-center gap-1 text-xs font-medium',
              isPositive ? 'text-emerald-400' : 'text-red-400'
            )}
          >
            {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-2xl font-semibold text-ink tracking-tight">{value}</p>
        <p className="text-sm text-ink-muted mt-0.5">{label}</p>
        {trendLabel && <p className="text-xs text-ink-soft mt-1">{trendLabel}</p>}
      </div>
    </div>
  )
}
