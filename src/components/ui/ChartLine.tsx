import { cn } from '@/lib/utils'

interface ChartLineProps {
  data: number[]
  labels?: string[]
  className?: string
  height?: number
}

export function ChartLine({ data, labels, className, height = 80 }: ChartLineProps) {
  if (data.length < 2) return null
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const range = max - min || 1
  const width = 100
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 8)
    return `${x},${y}`
  }).join(' ')

  return (
    <div className={cn('w-full', className)}>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="none">
        <polyline
          points={points}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {data.map((v, i) => {
          const x = (i / (data.length - 1)) * width
          const y = height - ((v - min) / range) * (height - 8)
          return <circle key={i} cx={x} cy={y} r="2" fill="var(--color-accent)" />
        })}
      </svg>
      {labels && (
        <div className="flex justify-between mt-2">
          {labels.map((l) => (
            <span key={l} className="text-xs text-ink-soft">{l}</span>
          ))}
        </div>
      )}
    </div>
  )
}
