import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const COMPARE_MAX = 3

interface CompareState {
  slugs: string[]
  /** true — qo'shildi, false — limit (3) to'lgan */
  toggle: (slug: string) => 'added' | 'removed' | 'full'
  remove: (slug: string) => void
  clear: () => void
}

export const useCompare = create<CompareState>()(
  persist(
    (set, get) => ({
      slugs: [],
      toggle: (slug) => {
        const s = get().slugs
        if (s.includes(slug)) {
          set({ slugs: s.filter((x) => x !== slug) })
          return 'removed'
        }
        if (s.length >= COMPARE_MAX) return 'full'
        set({ slugs: [...s, slug] })
        return 'added'
      },
      remove: (slug) => set((st) => ({ slugs: st.slugs.filter((x) => x !== slug) })),
      clear: () => set({ slugs: [] }),
    }),
    { name: 'ens-compare', version: 1 },
  ),
)
