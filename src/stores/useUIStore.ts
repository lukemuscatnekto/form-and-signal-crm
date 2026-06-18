import { create } from 'zustand'
import type { Toast } from '@/types/crm.types'
import { generateId } from '@/lib/utils'

interface UIState {
  sidebarOpen: boolean
  mobileNavOpen: boolean
  selectedLeadId: string | null
  selectedProjectId: string | null
  selectedClientId: string | null
  modalOpen: string | null
  modalData: Record<string, unknown> | null
  drawerOpen: string | null
  drawerData: Record<string, unknown> | null
  toasts: Toast[]
  searchOpen: boolean
  shortcutsOpen: boolean

  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setMobileNavOpen: (open: boolean) => void
  setSelectedLeadId: (id: string | null) => void
  setSelectedProjectId: (id: string | null) => void
  setSelectedClientId: (id: string | null) => void
  openModal: (name: string, data?: Record<string, unknown>) => void
  closeModal: () => void
  openDrawer: (name: string, data?: Record<string, unknown>) => void
  closeDrawer: () => void
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
  setSearchOpen: (open: boolean) => void
  setShortcutsOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>((set, get) => ({
  sidebarOpen: true,
  mobileNavOpen: false,
  selectedLeadId: null,
  selectedProjectId: null,
  selectedClientId: null,
  modalOpen: null,
  modalData: null,
  drawerOpen: null,
  drawerData: null,
  toasts: [],
  searchOpen: false,
  shortcutsOpen: false,

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  setSelectedLeadId: (id) => set({ selectedLeadId: id }),
  setSelectedProjectId: (id) => set({ selectedProjectId: id }),
  setSelectedClientId: (id) => set({ selectedClientId: id }),
  openModal: (name, data) => set({ modalOpen: name, modalData: data ?? null }),
  closeModal: () => set({ modalOpen: null, modalData: null }),
  openDrawer: (name, data) => set({ drawerOpen: name, drawerData: data ?? null }),
  closeDrawer: () => set({ drawerOpen: null, drawerData: null }),
  addToast: (toast) => {
    const id = generateId()
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }))
    const duration = toast.duration ?? 4000
    setTimeout(() => get().removeToast(id), duration)
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
}))
