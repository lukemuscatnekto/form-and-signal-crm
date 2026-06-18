import type { AppPreferences } from '@/types/crm.types'

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

export function formatCurrency(
  amount: number,
  currency: AppPreferences['currency'] = 'EUR'
): string {
  const symbols: Record<AppPreferences['currency'], string> = {
    EUR: '€',
    USD: '$',
    GBP: '£',
  }
  return `${symbols[currency]}${amount.toLocaleString('en-MT', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`
}

export function formatDate(
  date: string,
  format: AppPreferences['dateFormat'] = 'DD/MM/YYYY'
): string {
  const d = new Date(date)
  if (isNaN(d.getTime())) return date
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  switch (format) {
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`
    default:
      return `${day}/${month}/${year}`
  }
}

export function formatRelativeTime(date: string): string {
  const now = new Date()
  const then = new Date(date)
  const diffMs = now.getTime() - then.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours} hours ago`
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  return formatDate(date)
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function daysBetween(start: string, end: string): number {
  const s = new Date(start)
  const e = new Date(end)
  return Math.floor((e.getTime() - s.getTime()) / 86400000)
}

export function daysInStage(updatedAt: string): number {
  return daysBetween(updatedAt, new Date().toISOString())
}

export function isOverdue(date: string): boolean {
  return new Date(date) < new Date() && new Date(date).toDateString() !== new Date().toDateString()
}

export function isDueWithinDays(date: string, days: number): boolean {
  const d = new Date(date)
  const now = new Date()
  const future = new Date()
  future.setDate(future.getDate() + days)
  return d >= now && d <= future
}

export function getMonthKey(date: string): string {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function getLastNMonths(n: number): string[] {
  const months: string[] = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  return months
}

export function getMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-')
  const d = new Date(Number(year), Number(month) - 1)
  return d.toLocaleDateString('en-MT', { month: 'short' })
}

export function getRevenueChartDisplay(getMonthlyRevenue: (monthKey: string) => number) {
  const months = getLastNMonths(6)
  const data = months.map((key) => ({
    key,
    label: getMonthLabel(key),
    value: getMonthlyRevenue(key),
  }))
  const hasData = data.some((d) => d.value > 0)
  const firstIndex = data.findIndex((d) => d.value > 0)
  const displayData =
    firstIndex >= 0
      ? data.slice(firstIndex).map(({ label, value }) => ({ label, value }))
      : data.map(({ label, value }) => ({ label, value }))

  let subtitle = 'No invoices paid yet'
  if (firstIndex >= 0) {
    const [year] = data[firstIndex].key.split('-')
    subtitle = `Revenue since ${getMonthLabel(data[firstIndex].key)} ${year}`
  }

  return { displayData, subtitle, hasData }
}

export interface WeekTaskItem {
  id: string
  name: string
  projectName: string
  projectId: string
  dueDate: string
  status: string
  overdue: boolean
}

export function getWeekTasks(
  projects: { id: string; name: string; deliverables: { id: string; name: string; status: string; dueDate: string }[] }[]
): { overdue: WeekTaskItem[]; upcoming: WeekTaskItem[] } {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const nextWeek = new Date(today)
  nextWeek.setDate(nextWeek.getDate() + 7)
  nextWeek.setHours(23, 59, 59, 999)

  const items: WeekTaskItem[] = projects.flatMap((project) =>
    project.deliverables
      .filter((d) => d.status !== 'Done' && d.dueDate)
      .map((d) => {
        const due = new Date(d.dueDate)
        due.setHours(0, 0, 0, 0)
        return {
          id: d.id,
          name: d.name,
          projectName: project.name,
          projectId: project.id,
          dueDate: d.dueDate,
          status: d.status,
          overdue: due < today,
        }
      })
      .filter((d) => {
        const due = new Date(d.dueDate)
        due.setHours(0, 0, 0, 0)
        return d.overdue || (due >= today && due <= nextWeek)
      })
  )

  const overdue = items.filter((t) => t.overdue).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
  const upcoming = items.filter((t) => !t.overdue).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())

  return { overdue, upcoming }
}

export function calculateInvoiceTotals(
  items: { quantity: number; unitPrice: number }[],
  taxRate: number
) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const taxAmount = subtotal * (taxRate / 100)
  const total = subtotal + taxAmount
  return { subtotal, taxAmount, total }
}

export function replaceTemplateVariables(
  template: string,
  vars: Record<string, string>
): string {
  let result = template
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value)
  }
  return result
}

export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function getInstagramUrl(handle: string): string {
  const username = handle.replace(/^@/, '').trim()
  return `https://instagram.com/${username}`
}

export function getWhatsAppUrl(phone: string, message?: string): string {
  const clean = phone.replace(/\D/g, '')
  const base = `https://wa.me/${clean}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function getMailtoUrl(email: string, subject?: string, body?: string): string {
  const params = new URLSearchParams()
  if (subject) params.set('subject', subject)
  if (body) params.set('body', body)
  const qs = params.toString()
  return `mailto:${email}${qs ? `?${qs}` : ''}`
}
