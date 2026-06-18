import type { CRMData } from '@/types/crm.types'
import { DEFAULT_BUSINESS_PROFILE } from '@/lib/constants'

const WRONG_DOMAINS = ['drivengloss.mt', 'masterofdetailing.mt'] as const

function fixWebsiteUrl(url: string | undefined): string | undefined {
  if (!url) return undefined
  if (url.includes('drivengloss.mt')) return 'https://www.drivengloss.com/'
  if (url.includes('masterofdetailing.mt')) return undefined
  return url
}

function fixInstagram(handle: string | undefined): string | undefined {
  if (!handle) return undefined
  if (handle === '@drivengloss.mt') return '@drivengloss'
  if (handle === '@masterofdetailing.mt') return '@masterofdetailing'
  return handle
}

/** Migrates persisted LocalStorage data from placeholder values to real business info. */
export function migrateCRMData<T extends Partial<CRMData>>(data: T): T {
  const migrated = { ...data }

  if (migrated.businessProfile) {
    const bp = { ...migrated.businessProfile }
    if (bp.phone === '+356 7700 0000' || bp.phone?.includes('7700 0000')) {
      bp.phone = DEFAULT_BUSINESS_PROFILE.phone
    }
    if (bp.whatsapp === '+35677000000' || bp.whatsapp?.includes('77000000')) {
      bp.whatsapp = DEFAULT_BUSINESS_PROFILE.whatsapp
    }
    if (!bp.email || bp.email.includes('example')) {
      bp.email = DEFAULT_BUSINESS_PROFILE.email
    }
    bp.name = bp.name || DEFAULT_BUSINESS_PROFILE.name
    bp.businessName = bp.businessName || DEFAULT_BUSINESS_PROFILE.businessName
    bp.address = bp.address || DEFAULT_BUSINESS_PROFILE.address
    bp.bankDetails = bp.bankDetails || DEFAULT_BUSINESS_PROFILE.bankDetails
    bp.taxRate = bp.taxRate ?? DEFAULT_BUSINESS_PROFILE.taxRate
    bp.dueDateDays = bp.dueDateDays ?? DEFAULT_BUSINESS_PROFILE.dueDateDays
    migrated.businessProfile = bp
  }

  if (migrated.clients) {
    migrated.clients = migrated.clients.map((client) => ({
      ...client,
      website: fixWebsiteUrl(client.website),
      instagram: fixInstagram(client.instagram),
    }))
  }

  if (migrated.projects) {
    migrated.projects = migrated.projects.map((project) => ({
      ...project,
      websiteUrl: fixWebsiteUrl(project.websiteUrl),
      instagramHandle: fixInstagram(project.instagramHandle),
    }))
  }

  if (migrated.expenses) {
    migrated.expenses = migrated.expenses.map((expense) =>
      expense.description.includes('drivengloss.mt')
        ? { ...expense, description: expense.description.replace('drivengloss.mt', 'drivengloss.com') }
        : expense
    )
  }

  // Ensure demo conversion rate if no Closed Won leads exist
  if (migrated.leads && !migrated.leads.some((l) => l.status === 'Closed Won')) {
    migrated.leads = migrated.leads.map((lead) => {
      if (lead.id === 'lead-1' || lead.id === 'lead-6') {
        return { ...lead, status: 'Closed Won' as const }
      }
      return lead
    })
  }

  return migrated
}

export function containsLegacyPlaceholders(data: Partial<CRMData>): boolean {
  const bp = data.businessProfile
  if (bp?.phone?.includes('7700') || bp?.whatsapp?.includes('7700')) return true
  if (data.clients?.some((c) => c.website && WRONG_DOMAINS.some((d) => c.website!.includes(d)))) return true
  if (data.projects?.some((p) => p.websiteUrl && WRONG_DOMAINS.some((d) => p.websiteUrl!.includes(d)))) return true
  return false
}
