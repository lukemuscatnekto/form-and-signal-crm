import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCRMStore } from '@/stores/useCRMStore'
import { useUIStore } from '@/stores/useUIStore'
import { Modal } from '@/components/ui/Modal'
import { SearchBar } from '@/components/ui/SearchBar'
import { useState } from 'react'

export function GlobalSearch() {
  const searchOpen = useUIStore((s) => s.searchOpen)
  const setSearchOpen = useUIStore((s) => s.setSearchOpen)
  const leads = useCRMStore((s) => s.leads)
  const projects = useCRMStore((s) => s.projects)
  const clients = useCRMStore((s) => s.clients)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    const items: { type: string; label: string; path: string }[] = []

    leads
      .filter((l) => l.businessName.toLowerCase().includes(q) || l.name.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((l) => items.push({ type: 'Lead', label: l.businessName, path: '/leads' }))

    projects
      .filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((p) => items.push({ type: 'Project', label: p.name, path: '/projects' }))

    clients
      .filter((c) => c.businessName.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((c) => items.push({ type: 'Client', label: c.businessName, path: '/clients' }))

    return items
  }, [query, leads, projects, clients])

  useEffect(() => {
    if (!searchOpen) setQuery('')
  }, [searchOpen])

  return (
    <Modal open={searchOpen} onClose={() => setSearchOpen(false)} title="Search" size="md">
      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search leads, projects, clients..."
        className="w-full mb-4"
      />
      <div className="space-y-1">
        {results.map((item, i) => (
          <button
            key={i}
            onClick={() => {
              navigate(item.path)
              setSearchOpen(false)
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-[var(--radius-sm)] hover:bg-surface-muted text-left"
          >
            <span className="text-sm text-ink">{item.label}</span>
            <span className="text-xs text-ink-soft">{item.type}</span>
          </button>
        ))}
        {query && results.length === 0 && (
          <p className="text-sm text-ink-muted text-center py-4">No results</p>
        )}
      </div>
    </Modal>
  )
}
