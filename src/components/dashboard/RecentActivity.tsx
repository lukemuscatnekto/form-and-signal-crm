import {
  MessageCircle, UserPlus, CheckCircle, Euro, FolderKanban, Image,
} from 'lucide-react'
import { useCRMStore } from '@/stores/useCRMStore'
import { formatRelativeTime } from '@/lib/utils'
import { Card } from '@/components/ui/Card'

const iconMap = {
  contact: MessageCircle,
  client: UserPlus,
  invoice: Euro,
  project: FolderKanban,
  content: Image,
  outreach: MessageCircle,
}

const colorMap = {
  contact: 'text-accent',
  client: 'text-emerald-400',
  invoice: 'text-emerald-400',
  project: 'text-amber-400',
  content: 'text-purple-400',
  outreach: 'text-accent',
}

export function RecentActivity() {
  const activities = useCRMStore((s) => s.activities)

  return (
    <Card padding="md">
      <h3 className="text-sm font-medium text-ink mb-4">Recent Activity</h3>
      <div className="space-y-3">
        {activities.slice(0, 8).map((activity, i) => {
          const Icon = iconMap[activity.type] ?? CheckCircle
          return (
            <div
              key={activity.id}
              className="flex items-start gap-3"
              style={{ opacity: 1 - i * 0.08 }}
            >
              <div className={`p-1.5 rounded-[var(--radius-sm)] bg-surface-muted ${colorMap[activity.type]}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-ink">{activity.message}</p>
                <p className="text-xs text-ink-soft">{formatRelativeTime(activity.timestamp)}</p>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
