import type { CRMData, Lead, Project, Invoice, Expense } from '@/types/crm.types'
import { downloadBlob } from './utils'

function toCSV(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0])
  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h]
          const str = val === null || val === undefined ? '' : String(val)
          return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str
        })
        .join(',')
    ),
  ]
  return lines.join('\n')
}

export function exportJSON(data: CRMData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  downloadBlob(blob, `fs-crm-backup-${new Date().toISOString().slice(0, 10)}.json`)
}

export function exportLeadsCSV(leads: Lead[]): void {
  const rows = leads.map((l) => ({
    name: l.name,
    businessName: l.businessName,
    email: l.email ?? '',
    phone: l.phone ?? '',
    category: l.category,
    source: l.source,
    status: l.status,
    priority: l.priority,
    lastContactDate: l.lastContactDate,
    nextFollowUpDate: l.nextFollowUpDate,
  }))
  const blob = new Blob([toCSV(rows)], { type: 'text/csv' })
  downloadBlob(blob, 'leads-export.csv')
}

export function exportProjectsCSV(projects: Project[]): void {
  const rows = projects.map((p) => ({
    name: p.name,
    clientName: p.clientName,
    status: p.status,
    tier: p.tier,
    price: p.price,
    paidAmount: p.paidAmount,
    deadlineDate: p.deadlineDate,
  }))
  const blob = new Blob([toCSV(rows)], { type: 'text/csv' })
  downloadBlob(blob, 'projects-export.csv')
}

export function exportInvoicesCSV(invoices: Invoice[]): void {
  const rows = invoices.map((i) => ({
    invoiceNumber: i.invoiceNumber,
    clientName: i.clientName,
    issueDate: i.issueDate,
    dueDate: i.dueDate,
    total: i.total,
    status: i.status,
  }))
  const blob = new Blob([toCSV(rows)], { type: 'text/csv' })
  downloadBlob(blob, 'invoices-export.csv')
}

export function exportExpensesCSV(expenses: Expense[]): void {
  const rows = expenses.map((e) => ({
    description: e.description,
    category: e.category,
    amount: e.amount,
    date: e.date,
    notes: e.notes,
  }))
  const blob = new Blob([toCSV(rows)], { type: 'text/csv' })
  downloadBlob(blob, 'expenses-export.csv')
}

export async function importJSON(file: File): Promise<CRMData> {
  const text = await file.text()
  const data = JSON.parse(text) as CRMData
  if (!data.leads || !data.projects) {
    throw new Error('Invalid CRM backup file')
  }
  return data
}
