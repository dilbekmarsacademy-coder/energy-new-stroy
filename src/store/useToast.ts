import { create } from 'zustand'

export type ToastTone = 'info' | 'success' | 'error'
export interface Toast {
  id: number
  title: string
  description?: string
  tone: ToastTone
}

interface ToastState {
  toasts: Toast[]
  push: (t: Omit<Toast, 'id' | 'tone'> & { tone?: ToastTone }) => void
  dismiss: (id: number) => void
}

let seq = 0
export const useToast = create<ToastState>()((set, get) => ({
  toasts: [],
  push: (t) => {
    const id = ++seq
    set({ toasts: [...get().toasts.slice(-3), { tone: 'info', ...t, id }] })
    setTimeout(() => get().dismiss(id), 4200)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((x) => x.id !== id) }),
}))

export const toast = (t: Parameters<ToastState['push']>[0]) => useToast.getState().push(t)
