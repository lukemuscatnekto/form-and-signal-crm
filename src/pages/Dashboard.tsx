import { Users, FolderKanban, Euro, TrendingUp } from 'lucide-react'
import { useCRMStore } from '@/stores/useCRMStore'
import { formatCurrency, getLastNMonths, getMonthKey } from '@/lib/utils'
import { StatCard } from '@/components/ui/StatCard'
import { PipelineOverview } from '@/components/dashboard/PipelineOverview'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import { WeekTasks } from '@/components/dashboard/WeekTasks'
import { RevenueChart } from '@/components/dashboard/RevenueChart'
import { Header } from '@/components/layout/Header'
import { PageContainer } from '@/components/layout/PageContainer'

export default function Dashboard() {
  const leads = useCRMStore((s) => s.leads)
  const payments = useCRMStore((s) => s.payments)
  const getActiveProjects = useCRMStore((s) => s.getActiveProjects)
  const getProjectsDueThisWeek = useCRMStore((s) => s.getProjectsDueThisWeek)
  const getConversionRate = useCRMStore((s) => s.getConversionRate)
  const getTotalLeadsChange = useCRMStore((s) => s.getTotalLeadsChange)
  const getMonthlyRevenue = useCRMStore((s) => s.getMonthlyRevenue)
  const preferences = useCRMStore((s) => s.preferences)

  const thisMonth = getMonthKey(new Date().toISOString())
  const lastMonth = getLastNMonths(2)[0]
  const thisMonthRev = getMonthlyRevenue(thisMonth)
  const lastMonthRev = getMonthlyRevenue(lastMonth)
  const revChange =
    lastMonthRev > 0 ? Math.round(((thisMonthRev - lastMonthRev) / lastMonthRev) * 100) : undefined
  const activeProjects = getActiveProjects()
  const conversionRate = getConversionRate()

  return (
    <>
      <Header title="Dashboard" subtitle="FORM & SIGNAL — Overview" />
      <PageContainer>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={<Users className="h-5 w-5" />}
            label="Total Leads"
            value={leads.length}
            trend={leads.length > 0 ? (getTotalLeadsChange() > 0 ? 12 : -5) : undefined}
            trendLabel={
              leads.length === 0
                ? 'No leads yet. Add your first lead above!'
                : `${getTotalLeadsChange()} new this week`
            }
          />
          <StatCard
            icon={<FolderKanban className="h-5 w-5" />}
            label="Active Projects"
            value={activeProjects.length}
            trendLabel={
              activeProjects.length === 0
                ? 'No active projects. Close your first deal!'
                : `${getProjectsDueThisWeek().length} due this week`
            }
          />
          <StatCard
            icon={<Euro className="h-5 w-5" />}
            label="Monthly Revenue"
            value={formatCurrency(thisMonthRev, preferences.currency)}
            trend={revChange}
            trendLabel={
              payments.length === 0 && thisMonthRev === 0
                ? 'No invoices paid yet. Send your first invoice!'
                : 'vs last month'
            }
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label="Conversion Rate"
            value={`${conversionRate}%`}
            trendLabel={
              leads.length === 0 ? 'Add leads to track conversion' : 'Closed Won / Total Leads'
            }
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <PipelineOverview />
          <RecentActivity />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <WeekTasks />
          <RevenueChart />
        </div>
      </PageContainer>
    </>
  )
}
