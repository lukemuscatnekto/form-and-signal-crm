import { cn } from '@/lib/utils'

interface PageContainerProps {
  children: React.ReactNode
  className?: string
  noPadding?: boolean
}

export function PageContainer({ children, className, noPadding }: PageContainerProps) {
  return (
    <main
      className={cn(
        'flex-1 overflow-y-auto scrollbar-thin pb-20 lg:pb-0',
        !noPadding && 'px-4 lg:px-8 py-6',
        className
      )}
    >
      {children}
    </main>
  )
}
