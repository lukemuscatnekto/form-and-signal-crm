import { cn, getInitials } from '@/lib/utils'

interface AvatarProps {
  name?: string
  src?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Avatar({ name = '', src, size = 'md', className }: AvatarProps) {
  const sizes = {
    sm: 'h-7 w-7 text-xs',
    md: 'h-9 w-9 text-sm',
    lg: 'h-12 w-12 text-base',
  }

  return (
    <div
      className={cn(
        'rounded-full bg-accent/20 text-accent font-medium flex items-center justify-center shrink-0',
        sizes[size],
        className
      )}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full rounded-full object-cover" />
      ) : (
        getInitials(name || '?')
      )}
    </div>
  )
}

export function AvatarGroup({ names, max = 3 }: { names: string[]; max?: number }) {
  const shown = names.slice(0, max)
  const remaining = names.length - max

  return (
    <div className="flex -space-x-2">
      {shown.map((name, i) => (
        <Avatar key={i} name={name} size="sm" className="ring-2 ring-surface" />
      ))}
      {remaining > 0 && (
        <div className="h-7 w-7 rounded-full bg-surface-muted text-ink-muted text-xs flex items-center justify-center ring-2 ring-surface">
          +{remaining}
        </div>
      )}
    </div>
  )
}
