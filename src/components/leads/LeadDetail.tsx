import { useState } from 'react'
import { useCRMStore } from '@/stores/useCRMStore'
import { useUIStore } from '@/stores/useUIStore'
import { LEAD_STATUS_COLORS, LEAD_STATUSES } from '@/lib/constants'
import { formatCurrency, getWhatsAppUrl, getMailtoUrl } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Drawer } from '@/components/ui/Drawer'
import { Timeline } from '@/components/ui/Timeline'
import { cn } from '@/lib/utils'
import type { LeadPriority } from '@/types/crm.types'

export function LeadStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'text-xs font-medium px-2 py-0.5 rounded-[var(--radius-full)]',
        LEAD_STATUS_COLORS[status as keyof typeof LEAD_STATUS_COLORS] ??
          'bg-surface-muted text-ink-muted'
      )}
    >
      {status}
    </span>
  )
}

export function PriorityIndicator({ priority }: { priority: LeadPriority }) {
  return (
    <Badge
      dot
      variant={priority === 'Hot' ? 'danger' : priority === 'Warm' ? 'warning' : 'neutral'}
    >
      {priority}
    </Badge>
  )
}

export function LeadDetailDrawer() {
  const drawerOpen = useUIStore((s) => s.drawerOpen)
  const drawerData = useUIStore((s) => s.drawerData)
  const closeDrawer = useUIStore((s) => s.closeDrawer)
  const addToast = useUIStore((s) => s.addToast)
  const convertLeadToClient = useCRMStore((s) => s.convertLeadToClient)
  const addLeadNote = useCRMStore((s) => s.addLeadNote)
  const moveLeadStatus = useCRMStore((s) => s.moveLeadStatus)
  const preferences = useCRMStore((s) => s.preferences)
  const getLeadById = useCRMStore((s) => s.getLeadById)

  const [noteText, setNoteText] = useState('')
  const open = drawerOpen === 'lead-detail'
  const leadId = drawerData?.leadId as string | undefined
  const lead = leadId ? getLeadById(leadId) : undefined

  if (!lead) return null

  const handleWhatsApp = () => {
    if (lead.phone) window.open(getWhatsAppUrl(lead.phone), '_blank')
  }

  const handleEmail = () => {
    if (lead.email) window.open(getMailtoUrl(lead.email), '_blank')
  }

  const handleAddNote = () => {
    if (!noteText.trim()) return
    addLeadNote(lead.id, {
      content: noteText,
      type: 'General',
      date: new Date().toISOString(),
    })
    setNoteText('')
    addToast({ type: 'success', message: 'Note added' })
  }

  return (
    <Drawer open={open} onClose={closeDrawer} title={lead.businessName} size="lg">
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <LeadStatusBadge status={lead.status} />
          <PriorityIndicator priority={lead.priority} />
          <Badge variant="neutral">{lead.category}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="label-sm">Contact</p>
            <p className="text-ink">{lead.name}</p>
          </div>
          <div>
            <p className="label-sm">Source</p>
            <p className="text-ink">{lead.source}</p>
          </div>
          {lead.email && (
            <div>
              <p className="label-sm">Email</p>
              <p className="text-ink">{lead.email}</p>
            </div>
          )}
          {lead.phone && (
            <div>
              <p className="label-sm">Phone</p>
              <p className="text-ink">{lead.phone}</p>
            </div>
          )}
          {lead.instagram && (
            <div>
              <p className="label-sm">Instagram</p>
              <p className="text-ink">{lead.instagram}</p>
            </div>
          )}
          {lead.estimatedValue && (
            <div>
              <p className="label-sm">Est. Value</p>
              <p className="text-ink">
                {formatCurrency(lead.estimatedValue, preferences.currency)}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {lead.phone && (
            <Button variant="secondary" size="sm" onClick={handleWhatsApp}>
              WhatsApp
            </Button>
          )}
          {lead.email && (
            <Button variant="secondary" size="sm" onClick={handleEmail}>
              Email
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              convertLeadToClient(lead.id)
              addToast({ type: 'success', message: 'Converted to client' })
            }}
          >
            Convert to Client
          </Button>
        </div>

        <div>
          <p className="label-sm mb-2">Move to Status</p>
          <Select
            value={lead.status}
            onChange={(e) =>
              moveLeadStatus(lead.id, e.target.value as typeof lead.status)
            }
            options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
          />
        </div>

        <div>
          <p className="label-sm mb-3">Notes</p>
          <Timeline
            items={lead.notes.map((n) => ({
              id: n.id,
              content: n.content,
              timestamp: n.date,
              color: 'accent' as const,
            }))}
          />
          <div className="mt-4 flex gap-2">
            <Input
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add a note..."
              className="flex-1"
            />
            <Button onClick={handleAddNote}>Add</Button>
          </div>
        </div>
      </div>
    </Drawer>
  )
}
