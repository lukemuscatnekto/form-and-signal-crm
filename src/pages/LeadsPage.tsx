import { useState, useMemo } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { useCRMStore } from '@/stores/useCRMStore'
import { useUIStore } from '@/stores/useUIStore'
import { LEAD_CATEGORIES, LEAD_STATUSES, LEAD_PRIORITIES } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import { Header } from '@/components/layout/Header'
import { PageContainer } from '@/components/layout/PageContainer'
import { SearchBar } from '@/components/ui/SearchBar'
import { Select } from '@/components/ui/Select'
import { Table } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Tabs } from '@/components/ui/Tabs'
import { LeadStatusBadge, PriorityIndicator } from '@/components/leads/LeadDetail'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import type { Lead } from '@/types/crm.types'

export default function LeadsPage() {
  const leads = useCRMStore((s) => s.leads)
  const deleteLead = useCRMStore((s) => s.deleteLead)
  const preferences = useCRMStore((s) => s.preferences)
  const openDrawer = useUIStore((s) => s.openDrawer)
  const addToast = useUIStore((s) => s.addToast)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [view, setView] = useState('table')
  const [sortKey, setSortKey] = useState('businessName')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const filtered = useMemo(() => {
    let result = [...leads]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.businessName.toLowerCase().includes(q) ||
          l.notes.some((n) => n.content.toLowerCase().includes(q))
      )
    }
    if (statusFilter) result = result.filter((l) => l.status === statusFilter)
    if (categoryFilter) result = result.filter((l) => l.category === categoryFilter)
    if (priorityFilter) result = result.filter((l) => l.priority === priorityFilter)

    result.sort((a, b) => {
      const aVal = String(a[sortKey as keyof Lead] ?? '')
      const bVal = String(b[sortKey as keyof Lead] ?? '')
      return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
    })
    return result
  }, [leads, search, statusFilter, categoryFilter, priorityFilter, sortKey, sortDir])

  const handleSort = (key: string) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  return (
    <>
      <Header title="Leads" subtitle={`${leads.length} total leads`} />
      <PageContainer>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <SearchBar value={search} onChange={setSearch} placeholder="Search leads..." className="flex-1" />
          <Tabs
            tabs={[
              { id: 'table', label: 'Table' },
              { id: 'cards', label: 'Cards' },
            ]}
            active={view}
            onChange={setView}
            variant="pills"
          />
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[{ value: '', label: 'All Statuses' }, ...LEAD_STATUSES.map((s) => ({ value: s, label: s }))]}
            className="w-40"
          />
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[{ value: '', label: 'All Categories' }, ...LEAD_CATEGORIES.map((c) => ({ value: c, label: c }))]}
            className="w-44"
          />
          <Select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            options={[{ value: '', label: 'All Priorities' }, ...LEAD_PRIORITIES.map((p) => ({ value: p, label: p }))]}
            className="w-40"
          />
        </div>

        {view === 'table' ? (
          <Card padding="none" className="overflow-hidden">
            <Table<Lead>
              columns={[
                { key: 'businessName', header: 'Business', sortable: true, render: (r) => <span className="text-ink font-medium">{r.businessName}</span> },
                { key: 'name', header: 'Contact', sortable: true },
                { key: 'category', header: 'Category' },
                { key: 'status', header: 'Status', render: (r) => <LeadStatusBadge status={r.status} /> },
                { key: 'priority', header: 'Priority', render: (r) => <PriorityIndicator priority={r.priority} /> },
                { key: 'lastContactDate', header: 'Last Contact', render: (r) => formatDate(r.lastContactDate, preferences.dateFormat) },
                { key: 'nextFollowUpDate', header: 'Follow-up', render: (r) => formatDate(r.nextFollowUpDate, preferences.dateFormat) },
                {
                  key: 'actions',
                  header: '',
                  render: (r) => (
                    <DropdownMenu
                      trigger={<Button variant="icon" size="sm"><MoreHorizontal className="h-4 w-4" /></Button>}
                      items={[
                        { label: 'View', onClick: () => openDrawer('lead-detail', { leadId: r.id }) },
                        { label: 'Delete', onClick: () => { deleteLead(r.id); addToast({ type: 'success', message: 'Lead deleted' }) }, destructive: true },
                      ]}
                    />
                  ),
                },
              ]}
              data={filtered}
              keyField="id"
              onRowClick={(r) => openDrawer('lead-detail', { leadId: r.id })}
              selectedIds={selectedIds}
              onSelect={(id, sel) => setSelectedIds((prev) => sel ? [...prev, id] : prev.filter((i) => i !== id))}
              onSelectAll={(sel) => setSelectedIds(sel ? filtered.map((l) => l.id) : [])}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((lead) => (
              <Card
                key={lead.id}
                variant="interactive"
                padding="md"
                onClick={() => openDrawer('lead-detail', { leadId: lead.id })}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-ink">{lead.businessName}</p>
                    <p className="text-sm text-ink-muted">{lead.name}</p>
                  </div>
                  <PriorityIndicator priority={lead.priority} />
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  <LeadStatusBadge status={lead.status} />
                  <span className="text-xs text-ink-soft">{lead.category}</span>
                </div>
                <p className="text-xs text-ink-soft">
                  Last contact: {formatDate(lead.lastContactDate, preferences.dateFormat)}
                </p>
              </Card>
            ))}
          </div>
        )}
      </PageContainer>
    </>
  )
}
