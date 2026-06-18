import { Target } from 'lucide-react'
import { useCRMStore } from '@/stores/useCRMStore'
import { formatDate, getWeekTasks } from '@/lib/utils'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { cn } from '@/lib/utils'

function TaskRow({
  task,
  onToggle,
  dateFormat,
}: {
  task: ReturnType<typeof getWeekTasks>['overdue'][0]
  onToggle: () => void
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD'
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 p-2 rounded-[var(--radius-sm)]',
        task.overdue && 'border border-red-500/30 bg-red-500/5'
      )}
    >
      <Checkbox checked={false} onChange={onToggle} />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-ink">{task.name}</p>
        <p className="text-xs text-ink-soft">{task.projectName}</p>
      </div>
      <span className={cn('text-xs shrink-0', task.overdue ? 'text-red-400' : 'text-ink-muted')}>
        {task.overdue ? 'Overdue · ' : ''}
        {formatDate(task.dueDate, dateFormat)}
      </span>
    </div>
  )
}

export function WeekTasks() {
  const projects = useCRMStore((s) => s.projects)
  const toggleDeliverable = useCRMStore((s) => s.toggleDeliverable)
  const preferences = useCRMStore((s) => s.preferences)

  const { overdue, upcoming } = getWeekTasks(projects)
  const allTasks = [...overdue, ...upcoming]

  return (
    <Card padding="md">
      <h3 className="text-sm font-medium text-ink mb-4">This Week&apos;s Tasks</h3>
      {allTasks.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <Target className="h-12 w-12 text-ink-soft mb-3" />
          <p className="text-lg font-medium text-ink-muted">No tasks due this week</p>
          <p className="text-sm text-ink-soft mt-1">You&apos;re on track!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {overdue.length > 0 && (
            <p className="label-sm text-red-400 mb-1">Overdue</p>
          )}
          {overdue.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              dateFormat={preferences.dateFormat}
              onToggle={() => toggleDeliverable(task.projectId, task.id)}
            />
          ))}
          {upcoming.length > 0 && overdue.length > 0 && (
            <p className="label-sm mt-3 mb-1">Due this week</p>
          )}
          {upcoming.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              dateFormat={preferences.dateFormat}
              onToggle={() => toggleDeliverable(task.projectId, task.id)}
            />
          ))}
        </div>
      )}
    </Card>
  )
}
