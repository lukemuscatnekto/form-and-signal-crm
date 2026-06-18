import { useState } from 'react'
import { useCRMStore } from '@/stores/useCRMStore'
import { LEAD_CATEGORIES, LEAD_SOURCES, LEAD_STATUSES, LEAD_PRIORITIES } from '@/lib/constants'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { useUIStore } from '@/stores/useUIStore'

export function LeadFormModal() {
  const modalOpen = useUIStore((s) => s.modalOpen)
  const closeModal = useUIStore((s) => s.closeModal)
  const addToast = useUIStore((s) => s.addToast)
  const addLead = useCRMStore((s) => s.addLead)

  const [form, setForm] = useState({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    instagram: '',
    website: '',
    category: 'Other' as const,
    source: 'Inbound' as const,
    status: 'New' as const,
    priority: 'Warm' as const,
    notes: [] as never[],
    tags: [] as string[],
    lastContactDate: new Date().toISOString(),
    nextFollowUpDate: new Date().toISOString(),
    assignedTo: 'Luke',
    estimatedValue: 0,
  })

  const open = modalOpen === 'add-lead'

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.businessName.trim()) {
      addToast({ type: 'error', message: 'Business name is required' })
      return
    }
    if (!form.email && !form.phone && !form.instagram) {
      addToast({ type: 'error', message: 'At least one contact method required' })
      return
    }
    addLead({
      ...form,
      estimatedValue: form.estimatedValue || undefined,
      email: form.email || undefined,
      phone: form.phone || undefined,
      instagram: form.instagram || undefined,
      website: form.website || undefined,
    })
    addToast({ type: 'success', message: 'Lead added successfully' })
    closeModal()
    setForm({
      name: '', businessName: '', email: '', phone: '', instagram: '', website: '',
      category: 'Other', source: 'Inbound', status: 'New', priority: 'Warm',
      notes: [], tags: [], lastContactDate: new Date().toISOString(),
      nextFollowUpDate: new Date().toISOString(), assignedTo: 'Luke', estimatedValue: 0,
    })
  }

  return (
    <Modal open={open} onClose={closeModal} title="Add Lead" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Contact Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Business Name *" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Instagram" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} placeholder="@handle" />
          <Input label="Website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as typeof form.category })} options={LEAD_CATEGORIES.map((c) => ({ value: c, label: c }))} />
          <Select label="Source" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value as typeof form.source })} options={LEAD_SOURCES.map((s) => ({ value: s, label: s }))} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as typeof form.status })} options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))} />
          <Select label="Priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as typeof form.priority })} options={LEAD_PRIORITIES.map((p) => ({ value: p, label: p }))} />
          <Input label="Est. Value (€)" type="number" value={form.estimatedValue || ''} onChange={(e) => setForm({ ...form, estimatedValue: Number(e.target.value) })} />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={closeModal}>Cancel</Button>
          <Button type="submit">Add Lead</Button>
        </div>
      </form>
    </Modal>
  )
}
