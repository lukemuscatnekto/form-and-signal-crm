import { useState } from 'react'
import { useCRMStore } from '@/stores/useCRMStore'
import { formatCurrency, getLastNMonths, getMonthKey, getRevenueChartDisplay } from '@/lib/utils'
import { Header } from '@/components/layout/Header'
import { PageContainer } from '@/components/layout/PageContainer'
import { StatCard } from '@/components/ui/StatCard'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Tabs } from '@/components/ui/Tabs'
import { Table } from '@/components/ui/Table'
import { ChartBar } from '@/components/ui/ChartBar'
import { EmptyState } from '@/components/ui/EmptyState'
import { Euro, AlertCircle, TrendingUp, Receipt } from 'lucide-react'
import type { Invoice, Expense } from '@/types/crm.types'

const invoiceStatusVariant: Record<string, 'neutral' | 'accent' | 'warning' | 'success' | 'danger'> = {
  Draft: 'neutral',
  Sent: 'accent',
  Viewed: 'warning',
  Paid: 'success',
  Overdue: 'danger',
  Cancelled: 'neutral',
}

export default function FinancesPage() {
  const invoices = useCRMStore((s) => s.invoices)
  const expenses = useCRMStore((s) => s.expenses)
  const getMonthlyRevenue = useCRMStore((s) => s.getMonthlyRevenue)
  const getMonthlyExpenses = useCRMStore((s) => s.getMonthlyExpenses)
  const markInvoicePaid = useCRMStore((s) => s.markInvoicePaid)
  const preferences = useCRMStore((s) => s.preferences)
  const [tab, setTab] = useState('overview')

  const thisMonth = getMonthKey(new Date().toISOString())
  const lastMonth = getLastNMonths(2)[0]
  const thisMonthRev = getMonthlyRevenue(thisMonth)
  const lastMonthRev = getMonthlyRevenue(lastMonth)
  const thisMonthExp = getMonthlyExpenses(thisMonth)
  const profit = thisMonthRev - thisMonthExp
  const margin = thisMonthRev > 0 ? Math.round((profit / thisMonthRev) * 100) : 0

  const outstanding = invoices.filter((i) => ['Sent', 'Viewed', 'Overdue'].includes(i.status))
  const outstandingTotal = outstanding.reduce((s, i) => s + i.total, 0)
  const overdue = invoices.filter((i) => i.status === 'Overdue')
  const overdueTotal = overdue.reduce((s, i) => s + i.total, 0)
  const ytdRevenue = getLastNMonths(12).reduce((s, m) => s + getMonthlyRevenue(m), 0)
  const { displayData, subtitle, hasData } = getRevenueChartDisplay(getMonthlyRevenue)

  return (
    <>
      <Header title="Finances" subtitle="Revenue, invoices & expenses" />
      <PageContainer>
        <Tabs
          tabs={[
            { id: 'overview', label: 'Overview' },
            { id: 'invoices', label: 'Invoices' },
            { id: 'expenses', label: 'Expenses' },
            { id: 'pnl', label: 'Profit & Loss' },
          ]}
          active={tab}
          onChange={setTab}
          className="mb-6"
        />

        {tab === 'overview' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
              <StatCard
                icon={<Euro className="h-5 w-5" />}
                label="This Month"
                value={formatCurrency(thisMonthRev, preferences.currency)}
                trend={lastMonthRev > 0 ? Math.round(((thisMonthRev - lastMonthRev) / lastMonthRev) * 100) : 0}
              />
              <StatCard
                icon={<Receipt className="h-5 w-5" />}
                label="Outstanding"
                value={formatCurrency(outstandingTotal, preferences.currency)}
                trendLabel={`${outstanding.length} invoices`}
              />
              <StatCard
                icon={<AlertCircle className="h-5 w-5" />}
                label="Overdue"
                value={formatCurrency(overdueTotal, preferences.currency)}
                trendLabel={`${overdue.length} invoices`}
              />
              <StatCard
                icon={<TrendingUp className="h-5 w-5" />}
                label="YTD Revenue"
                value={formatCurrency(ytdRevenue, preferences.currency)}
              />
            </div>
            <Card padding="md">
              <div className="mb-4">
                <h3 className="text-sm font-medium text-ink">Revenue</h3>
                <p className="text-xs text-ink-soft mt-0.5">{subtitle}</p>
              </div>
              {hasData ? (
                <ChartBar data={displayData} />
              ) : (
                <EmptyState
                  icon={<Receipt className="h-12 w-12" />}
                  title="No invoices yet"
                  description="Create your first invoice in the Invoices tab."
                />
              )}
            </Card>
          </>
        )}

        {tab === 'invoices' && (
          <Card padding="none">
            <Table<Invoice>
              columns={[
                { key: 'invoiceNumber', header: '#', render: (r) => `#${r.invoiceNumber}` },
                { key: 'clientName', header: 'Client' },
                { key: 'total', header: 'Total', render: (r) => formatCurrency(r.total, preferences.currency) },
                { key: 'status', header: 'Status', render: (r) => <Badge variant={invoiceStatusVariant[r.status]}>{r.status}</Badge> },
                { key: 'dueDate', header: 'Due' },
                {
                  key: 'actions',
                  header: '',
                  render: (r) =>
                    r.status !== 'Paid' ? (
                      <Button variant="ghost" size="sm" onClick={() => markInvoicePaid(r.id)}>
                        Mark Paid
                      </Button>
                    ) : null,
                },
              ]}
              data={invoices.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())}
              keyField="id"
            />
          </Card>
        )}

        {tab === 'expenses' && (
          <Card padding="none">
            <Table<Expense>
              columns={[
                { key: 'description', header: 'Description', render: (r) => <span className="text-ink">{r.description}</span> },
                { key: 'category', header: 'Category' },
                { key: 'amount', header: 'Amount', render: (r) => formatCurrency(r.amount, preferences.currency) },
                { key: 'date', header: 'Date' },
                { key: 'notes', header: 'Notes' },
              ]}
              data={expenses}
              keyField="id"
            />
          </Card>
        )}

        {tab === 'pnl' && (
          <Card padding="lg" className="max-w-md">
            <h3 className="heading-section mb-6">This Month</h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-ink-muted">Revenue</span>
                <span className="text-ink font-medium">{formatCurrency(thisMonthRev, preferences.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Expenses</span>
                <span className="text-red-400 font-medium">-{formatCurrency(thisMonthExp, preferences.currency)}</span>
              </div>
              <div className="border-t border-border pt-4 flex justify-between">
                <span className="text-ink font-medium">Profit</span>
                <span className="text-emerald-400 font-semibold text-lg">
                  {formatCurrency(profit, preferences.currency)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-muted">Margin</span>
                <span className="text-ink">{margin}%</span>
              </div>
            </div>
          </Card>
        )}
      </PageContainer>
    </>
  )
}
