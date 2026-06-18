import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'icon'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: React.ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'bg-accent text-white hover:bg-accent-hover shadow-[var(--shadow-accent-glow)]',
    secondary: 'bg-surface-muted text-ink border border-border hover:border-border-strong',
    ghost: 'text-ink-muted hover:text-ink hover:bg-surface-muted',
    danger: 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20',
    icon: 'text-ink-muted hover:text-ink hover:bg-surface-muted',
  }
  const sizes = {
    sm: 'h-8 px-3 text-xs rounded-[var(--radius-sm)]',
    md: 'h-10 px-4 text-sm rounded-[var(--radius-sm)]',
    lg: 'h-12 px-6 text-base rounded-[var(--radius-md)]',
  }
  const iconSizes = {
    sm: 'h-8 w-8 rounded-[var(--radius-sm)]',
    md: 'h-10 w-10 rounded-[var(--radius-sm)]',
    lg: 'h-12 w-12 rounded-[var(--radius-md)]',
  }

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-50 disabled:pointer-events-none',
        variant === 'icon' ? iconSizes[size] : sizes[size],
        variants[variant],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  )
}
