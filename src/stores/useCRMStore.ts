import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Lead,
  Project,
  Client,
  ContentPost,
  Invoice,
  Expense,
  Payment,
  OutreachMessage,
  MessageTemplate,
  Activity,
  BusinessProfile,
  AppPreferences,
  Note,
  LeadStatus,
} from '@/types/crm.types'
import type { CRMData } from '@/types/crm.types'
import { PIPELINE_STATUS_MAP } from '@/types/crm.types'
import { seedData } from '@/data/seedData'
import { STORAGE_KEY, STORAGE_VERSION } from '@/lib/constants'
import { migrateCRMData } from '@/lib/migrateData'
import { generateId, getMonthKey } from '@/lib/utils'

interface CRMState {
  leads: Lead[]
  projects: Project[]
  clients: Client[]
  contentPosts: ContentPost[]
  invoices: Invoice[]
  expenses: Expense[]
  payments: Payment[]
  outreachMessages: OutreachMessage[]
  messageTemplates: MessageTemplate[]
  activities: Activity[]
  businessProfile: BusinessProfile
  preferences: AppPreferences
  initialized: boolean

  // Lead actions
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateLead: (id: string, updates: Partial<Lead>) => void
  deleteLead: (id: string) => void
  moveLeadStatus: (id: string, status: LeadStatus) => void
  addLeadNote: (leadId: string, note: Omit<Note, 'id'>) => void
  convertLeadToClient: (leadId: string) => string | null

  // Project actions
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => string
  updateProject: (id: string, updates: Partial<Project>) => void
  deleteProject: (id: string) => void
  toggleDeliverable: (projectId: string, deliverableId: string) => void

  // Client actions
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => string
  updateClient: (id: string, updates: Partial<Client>) => void
  deleteClient: (id: string) => void

  // Content actions
  addContentPost: (post: Omit<ContentPost, 'id' | 'createdAt'>) => string
  updateContentPost: (id: string, updates: Partial<ContentPost>) => void
  deleteContentPost: (id: string) => void

  // Invoice actions
  addInvoice: (invoice: Omit<Invoice, 'id' | 'createdAt'>) => string
  updateInvoice: (id: string, updates: Partial<Invoice>) => void
  deleteInvoice: (id: string) => void
  markInvoicePaid: (id: string) => void

  // Expense actions
  addExpense: (expense: Omit<Expense, 'id'>) => string
  updateExpense: (id: string, updates: Partial<Expense>) => void
  deleteExpense: (id: string) => void

  // Payment actions
  addPayment: (payment: Omit<Payment, 'id'>) => void

  // Outreach actions
  addOutreachMessage: (msg: Omit<OutreachMessage, 'id' | 'createdAt'>) => string
  updateOutreachMessage: (id: string, updates: Partial<OutreachMessage>) => void
  addMessageTemplate: (template: Omit<MessageTemplate, 'id' | 'createdAt' | 'usageCount'>) => string
  updateMessageTemplate: (id: string, updates: Partial<MessageTemplate>) => void

  // Activity
  addActivity: (activity: Omit<Activity, 'id'>) => void

  // Settings
  updateBusinessProfile: (updates: Partial<BusinessProfile>) => void
  updatePreferences: (updates: Partial<AppPreferences>) => void
  resetToSeed: () => void
  importData: (data: Partial<CRMState>) => void

  // Computed getters
  getLeadById: (id: string) => Lead | undefined
  getLeadsByStatus: (status: LeadStatus) => Lead[]
  getLeadsByPipelineColumn: (column: string) => Lead[]
  getHotLeads: () => Lead[]
  getFollowUpsToday: () => Lead[]
  getPipelineValue: () => number
  getMonthlyRevenue: (monthKey: string) => number
  getProjectProgress: (id: string) => number
  getClientById: (id: string) => Client | undefined
  getProjectById: (id: string) => Project | undefined
  getActiveProjects: () => Project[]
  getProjectsDueThisWeek: () => Project[]
  getConversionRate: () => number
  getTotalLeadsChange: () => number
  getMonthlyExpenses: (monthKey: string) => number
}

export const useCRMStore = create<CRMState>()(
  persist(
    (set, get) => ({
      ...seedData,
      initialized: true,

      addLead: (lead) => {
        const id = generateId()
        const now = new Date().toISOString()
        set((s) => ({
          leads: [...s.leads, { ...lead, id, createdAt: now, updatedAt: now }],
        }))
        get().addActivity({ type: 'contact', message: `Added lead ${lead.businessName}`, timestamp: now })
        return id
      },

      updateLead: (id, updates) => {
        set((s) => ({
          leads: s.leads.map((l) =>
            l.id === id ? { ...l, ...updates, updatedAt: new Date().toISOString() } : l
          ),
        }))
      },

      deleteLead: (id) => {
        set((s) => ({ leads: s.leads.filter((l) => l.id !== id) }))
      },

      moveLeadStatus: (id, status) => {
        const lead = get().getLeadById(id)
        if (!lead) return
        get().updateLead(id, { status })
        get().addActivity({
          type: 'contact',
          message: `Moved ${lead.businessName} to ${status}`,
          timestamp: new Date().toISOString(),
        })
      },

      addLeadNote: (leadId, note) => {
        const id = generateId()
        set((s) => ({
          leads: s.leads.map((l) =>
            l.id === leadId
              ? { ...l, notes: [...l.notes, { ...note, id }], updatedAt: new Date().toISOString() }
              : l
          ),
        }))
      },

      convertLeadToClient: (leadId) => {
        const lead = get().getLeadById(leadId)
        if (!lead) return null
        const clientId = generateId()
        const now = new Date().toISOString()
        const client: Client = {
          id: clientId,
          name: lead.name,
          businessName: lead.businessName,
          email: lead.email,
          phone: lead.phone,
          instagram: lead.instagram,
          website: lead.website,
          category: lead.category,
          projects: [],
          totalRevenue: 0,
          notes: lead.notes,
          referralSource: lead.source,
          createdAt: now,
        }
        set((s) => ({ clients: [...s.clients, client] }))
        get().updateLead(leadId, { status: 'Closed Won' })
        get().addActivity({
          type: 'client',
          message: `Converted ${lead.businessName} to client`,
          timestamp: now,
        })
        return clientId
      },

      addProject: (project) => {
        const id = generateId()
        const now = new Date().toISOString()
        set((s) => ({
          projects: [...s.projects, { ...project, id, createdAt: now, updatedAt: now }],
        }))
        get().addActivity({ type: 'project', message: `Created project ${project.name}`, timestamp: now })
        return id
      },

      updateProject: (id, updates) => {
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        }))
      },

      deleteProject: (id) => {
        set((s) => ({ projects: s.projects.filter((p) => p.id !== id) }))
      },

      toggleDeliverable: (projectId, deliverableId) => {
        set((s) => ({
          projects: s.projects.map((p) => {
            if (p.id !== projectId) return p
            return {
              ...p,
              deliverables: p.deliverables.map((d) => {
                if (d.id !== deliverableId) return d
                const isDone = d.status === 'Done'
                return {
                  ...d,
                  status: isDone ? 'Pending' : 'Done',
                  completedDate: isDone ? undefined : new Date().toISOString(),
                }
              }),
              updatedAt: new Date().toISOString(),
            }
          }),
        }))
      },

      addClient: (client) => {
        const id = generateId()
        const now = new Date().toISOString()
        set((s) => ({ clients: [...s.clients, { ...client, id, createdAt: now }] }))
        return id
      },

      updateClient: (id, updates) => {
        set((s) => ({
          clients: s.clients.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        }))
      },

      deleteClient: (id) => {
        set((s) => ({ clients: s.clients.filter((c) => c.id !== id) }))
      },

      addContentPost: (post) => {
        const id = generateId()
        const now = new Date().toISOString()
        set((s) => ({
          contentPosts: [...s.contentPosts, { ...post, id, createdAt: now }],
        }))
        return id
      },

      updateContentPost: (id, updates) => {
        set((s) => ({
          contentPosts: s.contentPosts.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        }))
      },

      deleteContentPost: (id) => {
        set((s) => ({ contentPosts: s.contentPosts.filter((p) => p.id !== id) }))
      },

      addInvoice: (invoice) => {
        const id = generateId()
        const now = new Date().toISOString()
        set((s) => ({
          invoices: [...s.invoices, { ...invoice, id, createdAt: now }],
        }))
        return id
      },

      updateInvoice: (id, updates) => {
        set((s) => ({
          invoices: s.invoices.map((i) => (i.id === id ? { ...i, ...updates } : i)),
        }))
      },

      deleteInvoice: (id) => {
        set((s) => ({ invoices: s.invoices.filter((i) => i.id !== id) }))
      },

      markInvoicePaid: (id) => {
        const invoice = get().invoices.find((i) => i.id === id)
        if (!invoice) return
        const now = new Date().toISOString()
        get().updateInvoice(id, { status: 'Paid', paidDate: now })
        get().addPayment({
          invoiceId: id,
          amount: invoice.total,
          date: now,
          method: 'Bank Transfer',
          notes: 'Marked as paid',
        })
        get().addActivity({
          type: 'invoice',
          message: `Invoice #${invoice.invoiceNumber} paid — €${invoice.total}`,
          timestamp: now,
        })
      },

      addExpense: (expense) => {
        const id = generateId()
        set((s) => ({ expenses: [...s.expenses, { ...expense, id }] }))
        return id
      },

      updateExpense: (id, updates) => {
        set((s) => ({
          expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...updates } : e)),
        }))
      },

      deleteExpense: (id) => {
        set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) }))
      },

      addPayment: (payment) => {
        const id = generateId()
        set((s) => ({ payments: [...s.payments, { ...payment, id }] }))
      },

      addOutreachMessage: (msg) => {
        const id = generateId()
        const now = new Date().toISOString()
        set((s) => ({
          outreachMessages: [...s.outreachMessages, { ...msg, id, createdAt: now }],
        }))
        return id
      },

      updateOutreachMessage: (id, updates) => {
        set((s) => ({
          outreachMessages: s.outreachMessages.map((m) => (m.id === id ? { ...m, ...updates } : m)),
        }))
      },

      addMessageTemplate: (template) => {
        const id = generateId()
        const now = new Date().toISOString()
        set((s) => ({
          messageTemplates: [
            ...s.messageTemplates,
            { ...template, id, usageCount: 0, createdAt: now },
          ],
        }))
        return id
      },

      updateMessageTemplate: (id, updates) => {
        set((s) => ({
          messageTemplates: s.messageTemplates.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }))
      },

      addActivity: (activity) => {
        const id = generateId()
        set((s) => ({
          activities: [{ ...activity, id }, ...s.activities].slice(0, 50),
        }))
      },

      updateBusinessProfile: (updates) => {
        set((s) => ({ businessProfile: { ...s.businessProfile, ...updates } }))
      },

      updatePreferences: (updates) => {
        set((s) => ({ preferences: { ...s.preferences, ...updates } }))
      },

      resetToSeed: () => {
        set({ ...seedData, initialized: true })
      },

      importData: (data) => {
        set((s) => ({ ...s, ...data, initialized: true }))
      },

      getLeadById: (id) => get().leads.find((l) => l.id === id),
      getLeadsByStatus: (status) => get().leads.filter((l) => l.status === status),
      getLeadsByPipelineColumn: (column) => {
        const statuses = PIPELINE_STATUS_MAP[column as keyof typeof PIPELINE_STATUS_MAP]
        if (!statuses) return []
        return get().leads.filter((l) => statuses.includes(l.status))
      },
      getHotLeads: () => get().leads.filter((l) => l.priority === 'Hot'),
      getFollowUpsToday: () => {
        const today = new Date().toDateString()
        return get().leads.filter(
          (l) => new Date(l.nextFollowUpDate).toDateString() === today
        )
      },
      getPipelineValue: () =>
        get().leads.reduce((sum, l) => sum + (l.estimatedValue ?? 0), 0),
      getMonthlyRevenue: (monthKey) => {
        return get().payments
          .filter((p) => getMonthKey(p.date) === monthKey)
          .reduce((sum, p) => sum + p.amount, 0)
      },
      getProjectProgress: (id) => {
        const project = get().projects.find((p) => p.id === id)
        if (!project || project.deliverables.length === 0) return 0
        const done = project.deliverables.filter((d) => d.status === 'Done').length
        return Math.round((done / project.deliverables.length) * 100)
      },
      getClientById: (id) => get().clients.find((c) => c.id === id),
      getProjectById: (id) => get().projects.find((p) => p.id === id),
      getActiveProjects: () =>
        get().projects.filter(
          (p) => !['Cancelled', 'On Hold', 'Maintenance'].includes(p.status)
        ),
      getProjectsDueThisWeek: () => {
        const now = new Date()
        const week = new Date()
        week.setDate(week.getDate() + 7)
        return get().projects.filter((p) => {
          const d = new Date(p.deadlineDate)
          return d >= now && d <= week
        })
      },
      getConversionRate: () => {
        const leads = get().leads
        if (leads.length === 0) return 0
        const won = leads.filter((l) => l.status === 'Closed Won').length
        return Math.round((won / leads.length) * 100)
      },
      getTotalLeadsChange: () => {
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        const recent = get().leads.filter((l) => new Date(l.createdAt) >= weekAgo).length
        return recent
      },
      getMonthlyExpenses: (monthKey) => {
        return get().expenses
          .filter((e) => getMonthKey(e.date) === monthKey)
          .reduce((sum, e) => sum + e.amount, 0)
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      migrate: (persistedState) => migrateCRMData(persistedState as Partial<CRMData>),
      partialize: (state) => ({
        leads: state.leads,
        projects: state.projects,
        clients: state.clients,
        contentPosts: state.contentPosts,
        invoices: state.invoices,
        expenses: state.expenses,
        payments: state.payments,
        outreachMessages: state.outreachMessages,
        messageTemplates: state.messageTemplates,
        activities: state.activities,
        businessProfile: state.businessProfile,
        preferences: state.preferences,
        initialized: state.initialized,
      }),
    }
  )
)

export type { CRMState }
