import { useState, useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import { useCRMStore } from '@/stores/useCRMStore'
import { PROJECT_STATUSES } from '@/lib/constants'
import { formatCurrency, formatDate, isOverdue, getInstagramUrl } from '@/lib/utils'
import { Header } from '@/components/layout/Header'
import { PageContainer } from '@/components/layout/PageContainer'
import { SearchBar } from '@/components/ui/SearchBar'
import { Select } from '@/components/ui/Select'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

const statusVariant: Record<string, 'accent' | 'warning' | 'success' | 'neutral' | 'info'> = {
  Discovery: 'info',
  Design: 'info',
  Build: 'accent',
  Review: 'warning',
  Launch: 'success',
  Maintenance: 'neutral',
  'On Hold': 'warning',
  Cancelled: 'neutral',
}

export default function ProjectsPage() {
  const projects = useCRMStore((s) => s.projects)
  const getProjectProgress = useCRMStore((s) => s.getProjectProgress)
  const toggleDeliverable = useCRMStore((s) => s.toggleDeliverable)
  const preferences = useCRMStore((s) => s.preferences)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const filtered = useMemo(() => {
    let result = [...projects]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.clientName.toLowerCase().includes(q)
      )
    }
    if (statusFilter) result = result.filter((p) => p.status === statusFilter)
    return result.sort(
      (a, b) => new Date(a.deadlineDate).getTime() - new Date(b.deadlineDate).getTime()
    )
  }, [projects, search, statusFilter])

  return (
    <>
      <Header title="Projects" subtitle={`${projects.length} projects`} />
      <PageContainer>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <SearchBar value={search} onChange={setSearch} placeholder="Search projects..." className="flex-1" />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[{ value: '', label: 'All Statuses' }, ...PROJECT_STATUSES.map((s) => ({ value: s, label: s }))]}
            className="w-44"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((project) => {
              const progress = getProjectProgress(project.id)
              const overdue = isOverdue(project.deadlineDate) && project.status !== 'Launch'
              return (
                <Card
                  key={project.id}
                  padding="md"
                  className={cn(overdue && 'border-red-500/30')}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-medium text-ink">{project.name}</p>
                      <p className="text-sm text-ink-muted">{project.clientName}</p>
                    </div>
                    <Badge variant={statusVariant[project.status] ?? 'neutral'}>
                      {project.status}
                    </Badge>
                  </div>

                  <div className="flex gap-2 mb-4">
                    <Badge variant="accent">{project.tier}</Badge>
                    <span className="text-sm text-ink-muted">
                      {formatCurrency(project.paidAmount, preferences.currency)} of{' '}
                      {formatCurrency(project.price, preferences.currency)}
                    </span>
                  </div>

                  <ProgressBar value={progress} label="Deliverables" showValue className="mb-3" />
                  <ProgressBar
                    value={project.paidAmount}
                    max={project.price}
                    color="success"
                    label="Payment"
                    showValue
                    className="mb-4"
                  />

                  <p className="text-xs text-ink-soft mb-3">
                    Deadline: {formatDate(project.deadlineDate, preferences.dateFormat)}
                    {overdue && <span className="text-red-400 ml-2">Overdue</span>}
                  </p>

                  <div className="space-y-1 mb-4">
                    {project.deliverables.slice(0, 4).map((d) => (
                      <label key={d.id} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={d.status === 'Done'}
                          onChange={() => toggleDeliverable(project.id, d.id)}
                          className="rounded border-border"
                        />
                        <span className={d.status === 'Done' ? 'text-ink-muted line-through' : 'text-ink'}>
                          {d.name}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    {project.websiteUrl && (
                      <a href={project.websiteUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm" icon={<ExternalLink className="h-3 w-3" />}>
                          Site
                        </Button>
                      </a>
                    )}
                    {project.instagramHandle && (
                      <a
                        href={getInstagramUrl(project.instagramHandle)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-ink-soft self-center hover:text-accent transition-colors"
                      >
                        {project.instagramHandle}
                      </a>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
      </PageContainer>
    </>
  )
}
