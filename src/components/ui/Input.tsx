import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  error?: string
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
}

export function Input({
  label,
  helperText,
  error,
  icon,
  iconPosition = 'left',
  className,
  id,
  ...props
}: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s/g, '-')

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="label-sm">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && iconPosition === 'left' && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          className={cn(
            'w-full h-10 bg-surface-muted border border-border rounded-[var(--radius-sm)] text-ink text-sm placeholder:text-ink-soft transition-colors duration-200 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30',
            icon && iconPosition === 'left' ? 'pl-10 pr-3' : icon ? 'pl-3 pr-10' : 'px-3',
            error && 'border-red-500/50',
            className
          )}
          {...props}
        />
        {icon && iconPosition === 'right' && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">
            {icon}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
      {helperText && !error && <p className="text-xs text-ink-soft">{helperText}</p>}
    </div>
  )
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export function Textarea({ label, error, className, id, ...props }: TextareaProps) {
  const inputId = id || label?.toLowerCase().replace(/\s/g, '-')
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="label-sm">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={cn(
          'w-full min-h-[100px] px-3 py-2 bg-surface-muted border border-border rounded-[var(--radius-sm)] text-ink text-sm placeholder:text-ink-soft resize-y focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/30',
          error && 'border-red-500/50',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
