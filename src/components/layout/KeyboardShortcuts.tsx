import { useEffect } from 'react'
import { useUIStore } from '@/stores/useUIStore'
import { Modal } from '@/components/ui/Modal'

export function KeyboardShortcuts() {
  const shortcutsOpen = useUIStore((s) => s.shortcutsOpen)
  const setShortcutsOpen = useUIStore((s) => s.setShortcutsOpen)
  const setSearchOpen = useUIStore((s) => s.setSearchOpen)
  const openModal = useUIStore((s) => s.openModal)
  const closeModal = useUIStore((s) => s.closeModal)
  const closeDrawer = useUIStore((s) => s.closeDrawer)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

      if (e.key === 'Escape') {
        closeModal()
        closeDrawer()
        setShortcutsOpen(false)
        setSearchOpen(false)
        return
      }

      if (isInput) return

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault()
        setShortcutsOpen(true)
        return
      }

      if (e.key === '/' || (e.metaKey && e.key === 'k')) {
        e.preventDefault()
        setSearchOpen(true)
        return
      }

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        openModal('add-lead')
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [closeModal, closeDrawer, setShortcutsOpen, setSearchOpen, openModal])

  return (
    <Modal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} title="Keyboard Shortcuts" size="sm">
      <div className="space-y-2 text-sm">
        {[
          { key: '/ or Cmd+K', action: 'Global search' },
          { key: 'N', action: 'New lead' },
          { key: 'Esc', action: 'Close modal/drawer' },
          { key: '?', action: 'Show shortcuts' },
        ].map((s) => (
          <div key={s.key} className="flex justify-between py-2">
            <span className="text-ink-muted">{s.action}</span>
            <kbd className="px-2 py-0.5 bg-surface-muted rounded text-xs">{s.key}</kbd>
          </div>
        ))}
      </div>
    </Modal>
  )
}
