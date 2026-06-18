import { Receipt } from 'lucide-react'
import { useCRMStore } from '@/stores/useCRMStore'
import { getRevenueChartDisplay } from '@/lib/utils'
import { ChartBar } from '@/components/ui/ChartBar'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'

export function RevenueChart() {
  const getMonthlyRevenue = useCRMStore((s) => s.getMonthlyRevenue)
  const { displayData, subtitle, hasData } = getRevenueChartDisplay(getMonthlyRevenue)

  return (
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
          title="No invoices paid yet"
          description="Create your first invoice in the Finances tab."
        />
      )}
    </Card>
  )
}
