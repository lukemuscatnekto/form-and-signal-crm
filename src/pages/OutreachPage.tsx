import { useState } from 'react'
import { Copy, Send, MessageCircle, TrendingUp, Calendar, Target } from 'lucide-react'
import { useCRMStore } from '@/stores/useCRMStore'
import { useUIStore } from '@/stores/useUIStore'
import { replaceTemplateVariables, getWhatsAppUrl } from '@/lib/utils'
import { Header } from '@/components/layout/Header'
import { PageContainer } from '@/components/layout/PageContainer'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Tabs } from '@/components/ui/Tabs'
import { Table } from '@/components/ui/Table'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import type { OutreachMessage } from '@/types/crm.types'

export default function OutreachPage() {
  const outreachMessages = useCRMStore((s) => s.outreachMessages)
  const messageTemplates = useCRMStore((s) => s.messageTemplates)
  const leads = useCRMStore((s) => s.leads)
  const addOutreachMessage = useCRMStore((s) => s.addOutreachMessage)
  const updateMessageTemplate = useCRMStore((s) => s.updateMessageTemplate)
  const addToast = useUIStore((s) => s.addToast)

  const [tab, setTab] = useState('messages')
  const [sendOpen, setSendOpen] = useState(false)
  const [selectedLeadId, setSelectedLeadId] = useState('')
  const [selectedTemplateId, setSelectedTemplateId] = useState('')
  const [messageBody, setMessageBody] = useState('')

  const thisWeek = outreachMessages.filter((m) => {
    const d = new Date(m.sentDate)
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    return d >= weekAgo
  })
  const replies = outreachMessages.filter((m) => m.status === 'Replied')
  const replyRate = outreachMessages.length > 0
    ? Math.round((replies.length / outreachMessages.length) * 100)
    : 0

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId)
    const template = messageTemplates.find((t) => t.id === templateId)
    const lead = leads.find((l) => l.id === selectedLeadId)
    if (template && lead) {
      const body = replaceTemplateVariables(template.body, {
        name: lead.name,
        business: lead.businessName,
        category: lead.category,
        website: lead.website ?? '',
      })
      setMessageBody(body)
    }
  }

  const handleSend = () => {
    const lead = leads.find((l) => l.id === selectedLeadId)
    if (!lead || !messageBody.trim()) return

    addOutreachMessage({
      leadId: lead.id,
      leadName: lead.name,
      businessName: lead.businessName,
      platform: 'WhatsApp',
      direction: 'Outbound',
      templateId: selectedTemplateId || undefined,
      body: messageBody,
      sentDate: new Date().toISOString(),
      status: 'Sent',
      notes: '',
    })

    if (selectedTemplateId) {
      const template = messageTemplates.find((t) => t.id === selectedTemplateId)
      if (template) {
        updateMessageTemplate(selectedTemplateId, { usageCount: template.usageCount + 1 })
      }
    }

    navigator.clipboard.writeText(messageBody)
    if (lead.phone) window.open(getWhatsAppUrl(lead.phone, messageBody), '_blank')

    addToast({ type: 'success', message: 'Message copied & WhatsApp opened' })
    setSendOpen(false)
    setMessageBody('')
    setSelectedLeadId('')
    setSelectedTemplateId('')
  }

  const copyTemplate = (body: string) => {
    navigator.clipboard.writeText(body)
    addToast({ type: 'success', message: 'Template copied' })
  }

  return (
    <>
      <Header
        title="Outreach"
        subtitle="Messages & templates"
        actions={
          <Button size="sm" icon={<Send className="h-4 w-4" />} onClick={() => setSendOpen(true)}>
            Send Message
          </Button>
        }
      />
      <PageContainer>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <StatCard icon={<MessageCircle className="h-5 w-5" />} label="Sent This Week" value={thisWeek.length} />
          <StatCard icon={<TrendingUp className="h-5 w-5" />} label="Reply Rate" value={`${replyRate}%`} />
          <StatCard icon={<Calendar className="h-5 w-5" />} label="Total Messages" value={outreachMessages.length} />
          <StatCard icon={<Target className="h-5 w-5" />} label="Templates" value={messageTemplates.length} />
        </div>

        <Tabs
          tabs={[
            { id: 'messages', label: 'Messages' },
            { id: 'templates', label: 'Templates' },
          ]}
          active={tab}
          onChange={setTab}
          className="mb-6"
        />

        {tab === 'messages' && (
          outreachMessages.length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="h-12 w-12" />}
              title="No outreach yet"
              description="Send your first message to a lead."
              actionLabel="Send Message"
              onAction={() => setSendOpen(true)}
            />
          ) : (
          <Card padding="none">
            <Table<OutreachMessage>
              columns={[
                { key: 'businessName', header: 'Business', render: (r) => <span className="text-ink font-medium">{r.businessName}</span> },
                { key: 'platform', header: 'Platform' },
                { key: 'direction', header: 'Direction' },
                { key: 'status', header: 'Status', render: (r) => <Badge variant={r.status === 'Replied' ? 'success' : 'accent'}>{r.status}</Badge> },
                { key: 'sentDate', header: 'Date', render: (r) => new Date(r.sentDate).toLocaleDateString('en-MT') },
                { key: 'body', header: 'Preview', render: (r) => <span className="truncate max-w-[200px]">{r.body.slice(0, 60)}...</span> },
              ]}
              data={outreachMessages.sort((a, b) => new Date(b.sentDate).getTime() - new Date(a.sentDate).getTime())}
              keyField="id"
            />
          </Card>
          )
        )}

        {tab === 'templates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {messageTemplates.map((template) => (
              <Card key={template.id} variant="interactive" padding="md">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-ink">{template.name}</p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="accent">{template.platform}</Badge>
                      <Badge variant="neutral">{template.purpose}</Badge>
                    </div>
                  </div>
                  <span className="text-xs text-ink-soft">{template.usageCount} uses</span>
                </div>
                <p className="text-sm text-ink-muted line-clamp-3 mb-3">{template.body}</p>
                <Button variant="ghost" size="sm" onClick={() => copyTemplate(template.body)}>
                  <Copy className="h-4 w-4 mr-1" /> Copy
                </Button>
              </Card>
            ))}
          </div>
        )}
      </PageContainer>

      <Modal open={sendOpen} onClose={() => setSendOpen(false)} title="Send Message" size="lg">
        <div className="space-y-4">
          <Select
            label="Lead"
            value={selectedLeadId}
            onChange={(e) => setSelectedLeadId(e.target.value)}
            options={[
              { value: '', label: 'Select lead...' },
              ...leads.map((l) => ({ value: l.id, label: `${l.businessName} — ${l.name}` })),
            ]}
          />
          <Select
            label="Template"
            value={selectedTemplateId}
            onChange={(e) => handleTemplateSelect(e.target.value)}
            options={[
              { value: '', label: 'No template' },
              ...messageTemplates.map((t) => ({ value: t.id, label: t.name })),
            ]}
          />
          <Textarea
            label="Message"
            value={messageBody}
            onChange={(e) => setMessageBody(e.target.value)}
            rows={6}
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setSendOpen(false)}>Cancel</Button>
            <Button onClick={handleSend} icon={<Send className="h-4 w-4" />}>
              Copy & Open WhatsApp
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
