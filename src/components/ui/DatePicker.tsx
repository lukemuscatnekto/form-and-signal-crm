import { useState } from 'react'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button'

interface DatePickerProps {
  value?: string
  onChange: (date: string) => void
  label?: string
  className?: string
}

export function DatePicker({ value, onChange, label, className }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const selected = value ? new Date(value) : new Date()
  const [viewDate, setViewDate] = useState(selected)

  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const startOffset = firstDay === 0 ? 6 : firstDay - 1

  const days: (number | null)[] = []
  for (let i = 0; i < startOffset; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) days.push(d)

  const selectDay = (day: number) => {
    const d = new Date(year, month, day)
    onChange(d.toISOString())
    setOpen(false)
  }

  return (
    <div className={cn('relative', className)}>
      {label && <label className="label-sm block mb-1.5">{label}</label>}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full h-10 px-3 bg-surface-muted border border-border rounded-[var(--radius-sm)] text-ink text-sm text-left"
      >
        {value ? new Date(value).toLocaleDateString('en-MT') : 'Select date'}
      </button>
      {open && (
        <div className="absolute z-50 mt-1 p-3 bg-surface border border-border rounded-[var(--radius-md)] shadow-xl w-64">
          <div className="flex items-center justify-between mb-3">
            <Button
              variant="icon"
              size="sm"
              onClick={() => setViewDate(new Date(year, month - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium">
              {viewDate.toLocaleDateString('en-MT', { month: 'long', year: 'numeric' })}
            </span>
            <Button
              variant="icon"
              size="sm"
              onClick={() => setViewDate(new Date(year, month + 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <span key={i} className="text-ink-soft py-1">{d}</span>
            ))}
            {days.map((day, i) =>
              day ? (
                <button
                  key={i}
                  type="button"
                  onClick={() => selectDay(day)}
                  className={cn(
                    'py-1.5 rounded-[var(--radius-sm)] text-sm hover:bg-accent/10 hover:text-accent',
                    value &&
                      new Date(value).getDate() === day &&
                      new Date(value).getMonth() === month &&
                      'bg-accent text-white hover:bg-accent'
                  )}
                >
                  {day}
                </button>
              ) : (
                <span key={i} />
              )
            )}
          </div>
        </div>
      )}
    </div>
  )
}
