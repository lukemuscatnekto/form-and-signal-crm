import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useState } from 'react'
import { useCRMStore } from '@/stores/useCRMStore'
import { PIPELINE_COLUMNS } from '@/lib/constants'
import { PIPELINE_STATUS_MAP, type Lead, type PipelineColumn } from '@/types/crm.types'
import { daysInStage, formatCurrency } from '@/lib/utils'
import { PriorityIndicator } from '@/components/leads/LeadDetail'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { useDroppable, useDraggable } from '@dnd-kit/core'

function PipelineCard({ lead }: { lead: Lead }) {
  const preferences = useCRMStore((s) => s.preferences)
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: lead.id,
    data: { lead },
  })

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`card-interactive p-3 cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-ink">{lead.businessName}</p>
        <PriorityIndicator priority={lead.priority} />
      </div>
      <Badge variant="neutral" size="sm">{lead.category}</Badge>
      {lead.estimatedValue && (
        <p className="text-xs text-ink-muted mt-2">
          {formatCurrency(lead.estimatedValue, preferences.currency)}
        </p>
      )}
      <p className="text-xs text-ink-soft mt-1">{daysInStage(lead.updatedAt)} days in stage</p>
    </div>
  )
}

function PipelineColumnView({ column, leads }: { column: PipelineColumn; leads: Lead[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: column })

  return (
    <div className="flex flex-col min-w-[240px] w-[240px] shrink-0">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-sm font-medium text-ink">{column}</h3>
        <span className="text-xs text-ink-muted bg-surface-muted px-2 py-0.5 rounded-full">
          {leads.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={`flex-1 space-y-2 p-2 rounded-[var(--radius-md)] min-h-[200px] transition-colors ${
          isOver ? 'bg-accent/5 border-2 border-dashed border-accent' : 'bg-surface-muted/30'
        }`}
      >
        {leads.map((lead) => <PipelineCard key={lead.id} lead={lead} />)}
      </div>
    </div>
  )
}

export function PipelineBoard() {
  const leads = useCRMStore((s) => s.leads)
  const moveLeadStatus = useCRMStore((s) => s.moveLeadStatus)
  const getPipelineValue = useCRMStore((s) => s.getPipelineValue)
  const preferences = useCRMStore((s) => s.preferences)
  const [activeLead, setActiveLead] = useState<Lead | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const getLeadsForColumn = (column: PipelineColumn) => {
    const statuses = PIPELINE_STATUS_MAP[column]
    return leads.filter((l) => statuses.includes(l.status))
  }

  const handleDragStart = (event: DragStartEvent) => {
    const lead = leads.find((l) => l.id === event.active.id)
    setActiveLead(lead ?? null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveLead(null)
    const { active, over } = event
    if (!over) return

    const leadId = active.id as string
    const column = over.id as PipelineColumn
    const statuses = PIPELINE_STATUS_MAP[column]
    if (statuses?.length) {
      moveLeadStatus(leadId, statuses[0])
    }
  }

  return (
    <div className="space-y-4">
      <Card padding="sm" className="flex flex-wrap gap-6 px-4 py-3">
        <div>
          <p className="label-sm">Pipeline Value</p>
          <p className="text-lg font-semibold text-ink">
            {formatCurrency(getPipelineValue(), preferences.currency)}
          </p>
        </div>
        <div>
          <p className="label-sm">Active Leads</p>
          <p className="text-lg font-semibold text-ink">{leads.length}</p>
        </div>
      </Card>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
          {PIPELINE_COLUMNS.map((col) => (
            <PipelineColumnView
              key={col}
              column={col}
              leads={getLeadsForColumn(col)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeLead && (
            <div className="card-interactive p-3 w-[220px] shadow-2xl">
              <p className="text-sm font-medium">{activeLead.businessName}</p>
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
