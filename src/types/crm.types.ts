export type LeadCategory =
  | 'Automotive'
  | 'Beauty & Wellness'
  | 'Fitness'
  | 'Food & Drink'
  | 'Trades'
  | 'Real Estate'
  | 'Other'

export type LeadSource =
  | 'Instagram DM'
  | 'WhatsApp'
  | 'Referral'
  | 'Google'
  | 'Cold Outreach'
  | 'Inbound'
  | 'Event'

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Replied'
  | 'Meeting Booked'
  | 'Proposal Sent'
  | 'Negotiating'
  | 'Closed Won'
  | 'Closed Lost'
  | 'Follow Up Later'

export type LeadPriority = 'Hot' | 'Warm' | 'Cold'

export type NoteType = 'General' | 'Call' | 'DM' | 'Email' | 'Meeting'

export interface Note {
  id: string
  content: string
  type: NoteType
  date: string
}

export interface Lead {
  id: string
  name: string
  businessName: string
  email?: string
  phone?: string
  instagram?: string
  website?: string
  category: LeadCategory
  source: LeadSource
  status: LeadStatus
  priority: LeadPriority
  notes: Note[]
  tags: string[]
  lastContactDate: string
  nextFollowUpDate: string
  assignedTo: string
  estimatedValue?: number
  createdAt: string
  updatedAt: string
}

export type ProjectStatus =
  | 'Discovery'
  | 'Design'
  | 'Build'
  | 'Review'
  | 'Launch'
  | 'Maintenance'
  | 'On Hold'
  | 'Cancelled'

export type ProjectTier = 'Starter' | 'Standard' | 'Premium' | 'Custom'

export type DeliverableStatus = 'Pending' | 'In Progress' | 'Review' | 'Done'

export interface Deliverable {
  id: string
  name: string
  status: DeliverableStatus
  dueDate: string
  completedDate?: string
}

export interface Project {
  id: string
  name: string
  clientId: string
  clientName: string
  status: ProjectStatus
  tier: ProjectTier
  price: number
  paidAmount: number
  startDate: string
  deadlineDate: string
  launchDate?: string
  deliverables: Deliverable[]
  notes: Note[]
  websiteUrl?: string
  googleBusinessUrl?: string
  instagramHandle?: string
  createdAt: string
  updatedAt: string
}

export interface Client {
  id: string
  name: string
  businessName: string
  email?: string
  phone?: string
  instagram?: string
  website?: string
  category: string
  projects: string[]
  totalRevenue: number
  lastProjectDate?: string
  testimonial?: {
    quote: string
    date: string
    platform: 'Google' | 'Instagram' | 'Website' | 'Direct'
  }
  referralSource?: string
  notes: Note[]
  createdAt: string
}

export type ContentPlatform =
  | 'Instagram'
  | 'TikTok'
  | 'Facebook'
  | 'LinkedIn'
  | 'Twitter'

export type ContentType = 'Reel' | 'Carousel' | 'Story' | 'Static' | 'Video'

export type ContentStatus = 'Idea' | 'Draft' | 'Scheduled' | 'Posted' | 'Archived'

export interface ContentPost {
  id: string
  platform: ContentPlatform
  type: ContentType
  title: string
  caption: string
  hashtags: string[]
  status: ContentStatus
  scheduledDate?: string
  postedDate?: string
  performance?: {
    likes: number
    comments: number
    shares: number
    saves: number
    reach: number
    engagement: number
  }
  assetUrl?: string
  projectId?: string
  notes: string
  createdAt: string
}

export type InvoiceStatus =
  | 'Draft'
  | 'Sent'
  | 'Viewed'
  | 'Paid'
  | 'Overdue'
  | 'Cancelled'

export interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  total: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  projectId: string
  clientId: string
  clientName: string
  issueDate: string
  dueDate: string
  paidDate?: string
  items: InvoiceItem[]
  subtotal: number
  taxRate: number
  taxAmount: number
  total: number
  status: InvoiceStatus
  notes: string
  createdAt: string
}

export type ExpenseCategory =
  | 'Software'
  | 'Hardware'
  | 'Marketing'
  | 'Travel'
  | 'Office'
  | 'Tax'
  | 'Other'

export interface Expense {
  id: string
  description: string
  category: ExpenseCategory
  amount: number
  date: string
  receiptUrl?: string
  notes: string
}

export type PaymentMethod =
  | 'Bank Transfer'
  | 'Cash'
  | 'PayPal'
  | 'Revolut'
  | 'Other'

export interface Payment {
  id: string
  invoiceId: string
  amount: number
  date: string
  method: PaymentMethod
  notes: string
}

export type OutreachPlatform =
  | 'Instagram'
  | 'WhatsApp'
  | 'Email'
  | 'Facebook'
  | 'In Person'

export type OutreachDirection = 'Outbound' | 'Inbound' | 'Reply'

export type OutreachStatus =
  | 'Draft'
  | 'Sent'
  | 'Delivered'
  | 'Read'
  | 'Replied'
  | 'No Reply'

export interface OutreachMessage {
  id: string
  leadId: string
  leadName: string
  businessName: string
  platform: OutreachPlatform
  direction: OutreachDirection
  templateId?: string
  subject?: string
  body: string
  sentDate: string
  status: OutreachStatus
  replyDate?: string
  notes: string
  createdAt: string
}

export type TemplatePurpose =
  | 'Cold'
  | 'Follow Up'
  | 'Proposal'
  | 'Onboarding'
  | 'Referral Request'

export interface MessageTemplate {
  id: string
  name: string
  platform: 'Instagram' | 'WhatsApp' | 'Email' | 'Facebook'
  purpose: TemplatePurpose
  subject?: string
  body: string
  variables: string[]
  usageCount: number
  createdAt: string
}

export interface Activity {
  id: string
  type: 'contact' | 'client' | 'invoice' | 'project' | 'content' | 'outreach'
  message: string
  timestamp: string
}

export interface BusinessProfile {
  name: string
  businessName: string
  email: string
  phone: string
  whatsapp: string
  address: string
  logoUrl?: string
  taxRate: number
  dueDateDays: number
  paymentTerms: string
  bankDetails: string
}

export interface AppPreferences {
  currency: 'EUR' | 'USD' | 'GBP'
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD'
  firstDayOfWeek: 'Monday' | 'Sunday'
  sidebarMode: 'open' | 'collapsed' | 'icons'
  theme: 'dark' | 'light' | 'system'
  notifications: boolean
}

export interface CRMData {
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
}

export interface Toast {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  duration?: number
}

export type PipelineColumn = 'New' | 'Contacted' | 'Meeting' | 'Proposal' | 'Closed'

export const PIPELINE_STATUS_MAP: Record<PipelineColumn, LeadStatus[]> = {
  New: ['New'],
  Contacted: ['Contacted', 'Replied'],
  Meeting: ['Meeting Booked'],
  Proposal: ['Proposal Sent', 'Negotiating'],
  Closed: ['Closed Won', 'Closed Lost', 'Follow Up Later'],
}
