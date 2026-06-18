import { useState, useEffect } from 'react'
import { Download, Trash2, HardDrive } from 'lucide-react'
import { useCRMStore } from '@/stores/useCRMStore'
import { useUIStore } from '@/stores/useUIStore'
import { exportJSON, exportLeadsCSV, exportProjectsCSV, exportInvoicesCSV, exportExpensesCSV, importJSON } from '@/lib/export'
import { getStorageUsage, formatBytes } from '@/lib/storage'
import { Header } from '@/components/layout/Header'
import { PageContainer } from '@/components/layout/PageContainer'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'
import { Select } from '@/components/ui/Select'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Tabs } from '@/components/ui/Tabs'

export default function SettingsPage() {
  const businessProfile = useCRMStore((s) => s.businessProfile)
  const preferences = useCRMStore((s) => s.preferences)
  const updateBusinessProfile = useCRMStore((s) => s.updateBusinessProfile)
  const updatePreferences = useCRMStore((s) => s.updatePreferences)
  const resetToSeed = useCRMStore((s) => s.resetToSeed)
  const importData = useCRMStore((s) => s.importData)
  const leads = useCRMStore((s) => s.leads)
  const projects = useCRMStore((s) => s.projects)
  const invoices = useCRMStore((s) => s.invoices)
  const expenses = useCRMStore((s) => s.expenses)
  const addToast = useUIStore((s) => s.addToast)
  const setShortcutsOpen = useUIStore((s) => s.setShortcutsOpen)

  const [tab, setTab] = useState('profile')
  const [confirmReset, setConfirmReset] = useState(false)
  const [storageUsage, setStorageUsage] = useState({ localStorage: 0, indexedDB: 0 })

  useEffect(() => {
    getStorageUsage().then(setStorageUsage)
  }, [])

  const handleExportJSON = () => {
    const data = useCRMStore.getState()
    exportJSON({
      leads: data.leads,
      projects: data.projects,
      clients: data.clients,
      contentPosts: data.contentPosts,
      invoices: data.invoices,
      expenses: data.expenses,
      payments: data.payments,
      outreachMessages: data.outreachMessages,
      messageTemplates: data.messageTemplates,
      activities: data.activities,
      businessProfile: data.businessProfile,
      preferences: data.preferences,
    })
    addToast({ type: 'success', message: 'Backup downloaded' })
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = await importJSON(file)
      importData(data)
      addToast({ type: 'success', message: 'Data imported successfully' })
    } catch {
      addToast({ type: 'error', message: 'Invalid backup file' })
    }
  }

  return (
    <>
      <Header title="Settings" subtitle="Profile, data & preferences" />
      <PageContainer>
        <Tabs
          tabs={[
            { id: 'profile', label: 'Business Profile' },
            { id: 'preferences', label: 'Preferences' },
            { id: 'data', label: 'Data Management' },
            { id: 'shortcuts', label: 'Shortcuts' },
          ]}
          active={tab}
          onChange={setTab}
          className="mb-6"
        />

        {tab === 'profile' && (
          <Card padding="lg" className="max-w-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Your Name" value={businessProfile.name} onChange={(e) => updateBusinessProfile({ name: e.target.value })} />
              <Input label="Business Name" value={businessProfile.businessName} onChange={(e) => updateBusinessProfile({ businessName: e.target.value })} />
              <Input label="Email" value={businessProfile.email} onChange={(e) => updateBusinessProfile({ email: e.target.value })} />
              <Input label="Phone" value={businessProfile.phone} onChange={(e) => updateBusinessProfile({ phone: e.target.value })} />
              <Input label="WhatsApp" value={businessProfile.whatsapp} onChange={(e) => updateBusinessProfile({ whatsapp: e.target.value })} />
              <Input label="Address" value={businessProfile.address} onChange={(e) => updateBusinessProfile({ address: e.target.value })} />
              <Input label="Tax Rate (%)" type="number" value={businessProfile.taxRate} onChange={(e) => updateBusinessProfile({ taxRate: Number(e.target.value) })} />
              <Input label="Due Date Days" type="number" value={businessProfile.dueDateDays} onChange={(e) => updateBusinessProfile({ dueDateDays: Number(e.target.value) })} />
              <div className="sm:col-span-2">
                <Input label="Payment Terms" value={businessProfile.paymentTerms} onChange={(e) => updateBusinessProfile({ paymentTerms: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <Input label="Bank Details" value={businessProfile.bankDetails} onChange={(e) => updateBusinessProfile({ bankDetails: e.target.value })} />
              </div>
            </div>
          </Card>
        )}

        {tab === 'preferences' && (
          <Card padding="lg" className="max-w-2xl space-y-6">
            <Select
              label="Currency"
              value={preferences.currency}
              onChange={(e) => updatePreferences({ currency: e.target.value as typeof preferences.currency })}
              options={[
                { value: 'EUR', label: 'EUR (€)' },
                { value: 'USD', label: 'USD ($)' },
                { value: 'GBP', label: 'GBP (£)' },
              ]}
            />
            <Select
              label="Date Format"
              value={preferences.dateFormat}
              onChange={(e) => updatePreferences({ dateFormat: e.target.value as typeof preferences.dateFormat })}
              options={[
                { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (Malta)' },
                { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
                { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
              ]}
            />
            <Select
              label="First Day of Week"
              value={preferences.firstDayOfWeek}
              onChange={(e) => updatePreferences({ firstDayOfWeek: e.target.value as typeof preferences.firstDayOfWeek })}
              options={[
                { value: 'Monday', label: 'Monday' },
                { value: 'Sunday', label: 'Sunday' },
              ]}
            />
            <Toggle
              label="Browser notifications"
              checked={preferences.notifications}
              onChange={(v) => updatePreferences({ notifications: v })}
            />
          </Card>
        )}

        {tab === 'data' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card padding="lg">
              <h3 className="text-sm font-medium text-ink mb-4">Export Data</h3>
              <div className="space-y-3">
                <Button variant="secondary" className="w-full" onClick={handleExportJSON} icon={<Download className="h-4 w-4" />}>
                  Full JSON Backup
                </Button>
                <Button variant="secondary" className="w-full" onClick={() => exportLeadsCSV(leads)}>
                  Export Leads CSV
                </Button>
                <Button variant="secondary" className="w-full" onClick={() => exportProjectsCSV(projects)}>
                  Export Projects CSV
                </Button>
                <Button variant="secondary" className="w-full" onClick={() => exportInvoicesCSV(invoices)}>
                  Export Invoices CSV
                </Button>
                <Button variant="secondary" className="w-full" onClick={() => exportExpensesCSV(expenses)}>
                  Export Expenses CSV
                </Button>
              </div>
            </Card>

            <Card padding="lg">
              <h3 className="text-sm font-medium text-ink mb-2">Import & Reset</h3>
              <p className="text-sm text-ink-soft mb-4">
                Saved data auto-migrates when placeholder phone numbers or old domains are detected.
                For a full refresh with corrected demo data, use Reset to Demo Data below.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="label-sm block mb-2">Import JSON Backup</label>
                  <input type="file" accept=".json" onChange={handleImport} className="text-sm text-ink-muted" />
                </div>
                <Button
                  variant="danger"
                  className="w-full"
                  onClick={() => setConfirmReset(true)}
                  icon={<Trash2 className="h-4 w-4" />}
                >
                  Reset to Demo Data
                </Button>
              </div>

              <div className="mt-6 pt-6 border-t border-border">
                <div className="flex items-center gap-2 text-ink-muted mb-2">
                  <HardDrive className="h-4 w-4" />
                  <span className="text-sm font-medium">Storage Usage</span>
                </div>
                <p className="text-sm text-ink-soft">
                  LocalStorage: {formatBytes(storageUsage.localStorage)}
                </p>
                <p className="text-sm text-ink-soft">
                  IndexedDB: {formatBytes(storageUsage.indexedDB)}
                </p>
              </div>
            </Card>
          </div>
        )}

        {tab === 'shortcuts' && (
          <Card padding="lg" className="max-w-md">
            <div className="space-y-3 text-sm">
              {[
                { key: '/ or Cmd+K', action: 'Global search' },
                { key: 'N', action: 'New lead' },
                { key: 'P', action: 'New project' },
                { key: 'C', action: 'New content post' },
                { key: 'Esc', action: 'Close modal/drawer' },
                { key: '?', action: 'Show shortcuts' },
              ].map((s) => (
                <div key={s.key} className="flex justify-between py-2 border-b border-border last:border-0">
                  <span className="text-ink-muted">{s.action}</span>
                  <kbd className="px-2 py-0.5 bg-surface-muted rounded text-xs text-ink">{s.key}</kbd>
                </div>
              ))}
            </div>
            <Button variant="secondary" className="mt-4" onClick={() => setShortcutsOpen(true)}>
              Practice Shortcuts
            </Button>
          </Card>
        )}
      </PageContainer>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetToSeed()
          setConfirmReset(false)
          addToast({ type: 'success', message: 'Reset to demo data' })
        }}
        title="Reset to Demo Data?"
        description="This will replace all your data with the seed demo data. This cannot be undone unless you have a backup."
        confirmLabel="Reset"
        destructive
      />
    </>
  )
}
