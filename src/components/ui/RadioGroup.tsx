import { cn } from '@/lib/utils'

interface RadioGroupProps {
  options: { value: string; label: string; description?: string }[]
  value: string
  onChange: (value: string) => void
  className?: string
}

export function RadioGroup({ options, value, onChange, className }: RadioGroupProps) {
  return (
    <div className={cn('grid gap-3', className)}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            'p-4 rounded-[var(--radius-md)] border text-left transition-all duration-200',
            value === opt.value
              ? 'border-accent bg-accent/5 shadow-[var(--shadow-accent-glow)]'
              : 'border-border bg-surface hover:border-border-strong'
          )}
        >
          <p className="text-sm font-medium text-ink">{opt.label}</p>
          {opt.description && (
            <p className="text-xs text-ink-muted mt-1">{opt.description}</p>
          )}
        </button>
      ))}
    </div>
  )
}
