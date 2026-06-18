import { cn } from '@/lib/utils'

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  indeterminate?: boolean
}

export function Checkbox({ label, indeterminate, className, id, ...props }: CheckboxProps) {
  const inputId = id || label?.toLowerCase().replace(/\s/g, '-')

  return (
    <label className={cn('flex items-center gap-2 cursor-pointer group', className)}>
      <input
        type="checkbox"
        id={inputId}
        ref={(el) => {
          if (el) el.indeterminate = indeterminate ?? false
        }}
        className="h-4 w-4 rounded border-border bg-surface-muted text-accent focus:ring-accent/50 focus:ring-offset-0 cursor-pointer"
        {...props}
      />
      {label && <span className="text-sm text-ink-muted group-hover:text-ink">{label}</span>}
    </label>
  )
}
