import { cn } from '@/lib/utils'

interface TableColumn<T> {
  key: string
  header: string
  render?: (row: T) => React.ReactNode
  sortable?: boolean
  className?: string
}

interface TableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  keyField: keyof T
  onRowClick?: (row: T) => void
  selectedIds?: string[]
  onSelect?: (id: string, selected: boolean) => void
  onSelectAll?: (selected: boolean) => void
  sortKey?: string
  sortDir?: 'asc' | 'desc'
  onSort?: (key: string) => void
  emptyMessage?: string
  className?: string
}

export function Table<T extends object>({
  columns,
  data,
  keyField,
  onRowClick,
  selectedIds,
  onSelect,
  onSelectAll,
  sortKey,
  sortDir,
  onSort,
  emptyMessage = 'No data',
  className,
}: TableProps<T>) {
  const allSelected = selectedIds && data.length > 0 && data.every((r) => selectedIds.includes(String(r[keyField])))

  return (
    <div className={cn('overflow-x-auto scrollbar-thin', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            {onSelect && (
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => onSelectAll?.(e.target.checked)}
                  className="h-4 w-4 rounded border-border"
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 text-left label-sm',
                  col.sortable && 'cursor-pointer hover:text-ink select-none',
                  col.className
                )}
                onClick={() => col.sortable && onSort?.(col.key)}
              >
                {col.header}
                {sortKey === col.key && (
                  <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (onSelect ? 1 : 0)} className="px-4 py-12 text-center text-ink-muted">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => {
              const id = String(row[keyField])
              return (
                <tr
                  key={id}
                  onClick={() => onRowClick?.(row)}
                  className={cn(
                    'border-b border-border transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-surface-muted/50'
                  )}
                >
                  {onSelect && (
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds?.includes(id)}
                        onChange={(e) => onSelect(id, e.target.checked)}
                        onClick={(e) => e.stopPropagation()}
                        className="h-4 w-4 rounded border-border"
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className={cn('px-4 py-3 text-ink-muted', col.className)}>
                      {col.render
                        ? col.render(row)
                        : String((row as Record<string, unknown>)[col.key] ?? '')}
                    </td>
                  ))}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}
