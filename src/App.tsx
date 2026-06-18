import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Sidebar } from '@/components/layout/Sidebar'
import { MobileNav } from '@/components/layout/MobileNav'
import { GlobalSearch } from '@/components/layout/GlobalSearch'
import { KeyboardShortcuts } from '@/components/layout/KeyboardShortcuts'
import { ToastContainer } from '@/components/ui/Toast'
import { LeadFormModal } from '@/components/leads/LeadForm'
import { LeadDetailDrawer } from '@/components/leads/LeadDetail'
import { Skeleton } from '@/components/ui/Skeleton'

const Dashboard = lazy(() => import('@/pages/Dashboard'))
const LeadsPage = lazy(() => import('@/pages/LeadsPage'))
const PipelinePage = lazy(() => import('@/pages/PipelinePage'))
const ProjectsPage = lazy(() => import('@/pages/ProjectsPage'))
const ClientsPage = lazy(() => import('@/pages/ClientsPage'))
const ContentPage = lazy(() => import('@/pages/ContentPage'))
const FinancesPage = lazy(() => import('@/pages/FinancesPage'))
const OutreachPage = lazy(() => import('@/pages/OutreachPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))

function PageLoader() {
  return (
    <div className="flex-1 p-8 space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  )
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3 }}
      className="flex-1 flex flex-col min-h-screen"
    >
      {children}
    </motion.div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-canvas text-ink overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <AnimatePresence mode="wait">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<AppLayout><Dashboard /></AppLayout>} />
                <Route path="/leads" element={<AppLayout><LeadsPage /></AppLayout>} />
                <Route path="/pipeline" element={<AppLayout><PipelinePage /></AppLayout>} />
                <Route path="/projects" element={<AppLayout><ProjectsPage /></AppLayout>} />
                <Route path="/clients" element={<AppLayout><ClientsPage /></AppLayout>} />
                <Route path="/content" element={<AppLayout><ContentPage /></AppLayout>} />
                <Route path="/finances" element={<AppLayout><FinancesPage /></AppLayout>} />
                <Route path="/outreach" element={<AppLayout><OutreachPage /></AppLayout>} />
                <Route path="/settings" element={<AppLayout><SettingsPage /></AppLayout>} />
              </Routes>
            </Suspense>
          </AnimatePresence>
        </div>
        <MobileNav />
      </div>
      <ToastContainer />
      <GlobalSearch />
      <KeyboardShortcuts />
      <LeadFormModal />
      <LeadDetailDrawer />
    </BrowserRouter>
  )
}
