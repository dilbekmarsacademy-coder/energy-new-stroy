import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface RequestItem {
  slug: string
  qty: number
}

interface RequestListState {
  items: RequestItem[]
  add: (slug: string, qty?: number) => void
  remove: (slug: string) => void
  setQty: (slug: string, qty: number) => void
  has: (slug: string) => boolean
  clear: () => void
}

/** So'rovga qo'shilgan mahsulotlar (localStorage'da saqlanadi) */
export const useRequestList = create<RequestListState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (slug, qty = 1) =>
        set((s) =>
          s.items.some((i) => i.slug === slug)
            ? { items: s.items.map((i) => (i.slug === slug ? { ...i, qty: i.qty + qty } : i)) }
            : { items: [...s.items, { slug, qty }] },
        ),
      remove: (slug) => set((s) => ({ items: s.items.filter((i) => i.slug !== slug) })),
      setQty: (slug, qty) =>
        set((s) => ({ items: s.items.map((i) => (i.slug === slug ? { ...i, qty: Math.max(1, Math.min(9999, qty)) } : i)) })),
      has: (slug) => get().items.some((i) => i.slug === slug),
      clear: () => set({ items: [] }),
    }),
    { name: 'ens-request-list', version: 1 },
  ),
)
