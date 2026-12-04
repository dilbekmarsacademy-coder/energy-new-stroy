import { create } from 'zustand'

/** Bir vaqtda faqat MAX_ACTIVE ta Canvas uzluksiz render qiladi; qolganlari pauzada ('demand'). */
export const MAX_ACTIVE = 2

interface Entry {
  id: string
  ratio: number
  priority: number
  t: number
}
interface BudgetState {
  entries: Entry[]
  active: string[]
  report: (id: string, ratio: number, priority?: number) => void
  leave: (id: string) => void
}

function computeActive(entries: Entry[]) {
  return entries
    .filter((e) => e.ratio > 0)
    .sort((a, b) => b.priority - a.priority || b.ratio - a.ratio || b.t - a.t)
    .slice(0, MAX_ACTIVE)
    .map((e) => e.id)
}

export const useCanvasBudget = create<BudgetState>()((set, get) => ({
  entries: [],
  active: [],
  report: (id, ratio, priority = 0) => {
    const rest = get().entries.filter((e) => e.id !== id)
    const entries = [...rest, { id, ratio, priority, t: performance.now() }]
    const active = computeActive(entries)
    const prev = get().active
    if (active.length === prev.length && active.every((a, i) => a === prev[i])) set({ entries })
    else set({ entries, active })
  },
  leave: (id) => {
    const entries = get().entries.filter((e) => e.id !== id)
    set({ entries, active: computeActive(entries) })
  },
}))
