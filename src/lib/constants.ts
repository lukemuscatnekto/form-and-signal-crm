import type {
  LeadStatus,
  LeadPriority,
  ProjectTier,
  ProjectStatus,
  InvoiceStatus,
  ContentPlatform,
} from '@/types/crm.types'

export const LEAD_CATEGORIES = [
  'Automotive',
  'Beauty & Wellness',
  'Fitness',
  'Food & Drink',
  'Trades',
  'Real Estate',
  'Other',
] as const

export const LEAD_SOURCES = [
  'Instagram DM',
  'WhatsApp',
  'Referral',
  'Google',
  'Cold Outreach',
  'Inbound',
  'Event',
] as const

export const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Replied',
  'Meeting Booked',
  'Proposal Sent',
  'Negotiating',
  'Closed Won',
  'Closed Lost',
  'Follow Up Later',
]

export const LEAD_PRIORITIES: LeadPriority[] = ['Hot', 'Warm', 'Cold']

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Discovery',
  'Design',
  'Build',
  'Review',
  'Launch',
  'Maintenance',
  'On Hold',
  'Cancelled',
]

export const PROJECT_TIERS: ProjectTier[] = ['Starter', 'Standard', 'Premium', 'Custom']

export const TIER_PRICES: Record<ProjectTier, number> = {
  Starter: 350,
  Standard: 647,
  Premium: 947,
  Custom: 0,
}

export const TIER_DELIVERABLES: Record<ProjectTier, string[]> = {
  Starter: [
    'Landing page',
    'WhatsApp button',
    'Contact form',
    'GBP setup',
    'Basic SEO',
  ],
  Standard: [
    '3-5 pages',
    'WhatsApp + forms',
    'GBP optimized',
    '5 IG templates',
    'Analytics',
    'Full SEO',
  ],
  Premium: [
    'Everything in Standard',
    'Booking funnel',
    '10 IG posts',
    'Review system',
    '1-month support',
    'Competitor analysis',
  ],
  Custom: [],
}

export const INVOICE_STATUSES: InvoiceStatus[] = [
  'Draft',
  'Sent',
  'Viewed',
  'Paid',
  'Overdue',
  'Cancelled',
]

export const EXPENSE_CATEGORIES = [
  'Software',
  'Hardware',
  'Marketing',
  'Travel',
  'Office',
  'Tax',
  'Other',
] as const

export const CONTENT_PLATFORMS: ContentPlatform[] = [
  'Instagram',
  'TikTok',
  'Facebook',
  'LinkedIn',
  'Twitter',
]

export const PLATFORM_COLORS: Record<ContentPlatform, string> = {
  Instagram: '#4c6bff',
  TikTok: '#ff0050',
  Facebook: '#1877f2',
  LinkedIn: '#0a66c2',
  Twitter: '#1da1f2',
}

export const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: 'LayoutDashboard' },
  { path: '/leads', label: 'Leads', icon: 'Users' },
  { path: '/pipeline', label: 'Pipeline', icon: 'Kanban' },
  { path: '/projects', label: 'Projects', icon: 'FolderKanban' },
  { path: '/clients', label: 'Clients', icon: 'Building2' },
  { path: '/content', label: 'Content', icon: 'Image' },
  { path: '/finances', label: 'Finances', icon: 'Euro' },
  { path: '/outreach', label: 'Outreach', icon: 'MessageCircle' },
  { path: '/settings', label: 'Settings', icon: 'Settings' },
] as const

export const STORAGE_KEY = 'fs-crm-data'
export const STORAGE_VERSION = 2
export const INDEXED_DB_NAME = 'fs-crm-assets'
export const INDEXED_DB_STORE = 'assets'

export const DEFAULT_BUSINESS_PROFILE = {
  name: 'Luke',
  businessName: 'FORM & SIGNAL',
  email: 'hello@formandsignal.com',
  phone: '+356 7742 4141',
  whatsapp: '+35677424141',
  address: 'Malta',
  taxRate: 18,
  dueDateDays: 14,
  paymentTerms: 'Payment due within 14 days of invoice date.',
  bankDetails: 'Revolut Business — FORM & SIGNAL',
}

export const DEFAULT_PREFERENCES = {
  currency: 'EUR' as const,
  dateFormat: 'DD/MM/YYYY' as const,
  firstDayOfWeek: 'Monday' as const,
  sidebarMode: 'open' as const,
  theme: 'dark' as const,
  notifications: true,
}

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = {
  New: 'bg-surface-muted text-ink-muted',
  Contacted: 'bg-accent/10 text-accent',
  Replied: 'bg-emerald-500/10 text-emerald-400',
  'Meeting Booked': 'bg-amber-500/10 text-amber-400',
  'Proposal Sent': 'bg-purple-500/10 text-purple-400',
  Negotiating: 'bg-purple-500/10 text-purple-400',
  'Closed Won': 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20',
  'Closed Lost': 'bg-red-500/10 text-red-400',
  'Follow Up Later': 'bg-ink-soft/10 text-ink-soft',
}

export const PIPELINE_COLUMNS = ['New', 'Contacted', 'Meeting', 'Proposal', 'Closed'] as const
