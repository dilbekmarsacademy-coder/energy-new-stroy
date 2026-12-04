import { create } from 'zustand'
import type { Lang } from '@/data/types'
import { applyTheme, currentTheme, type Theme } from '@/lib/theme'

interface UIState {
  menuOpen: boolean
  setMenu: (v: boolean) => void
  preloaderDone: boolean
  setPreloaderDone: () => void
  lang: Lang
  setLang: (l: Lang) => void
  drawerOpen: boolean
  setDrawer: (v: boolean) => void
  compareOpen: boolean
  setCompareOpen: (v: boolean) => void
  paletteOpen: boolean
  setPalette: (v: boolean) => void
  theme: Theme
  setTheme: (t: Theme) => void
}

const firstVisit = typeof sessionStorage !== 'undefined' && !sessionStorage.getItem('ens-preloaded')

export const useUI = create<UIState>()((set) => ({
  menuOpen: false,
  setMenu: (menuOpen) => set({ menuOpen }),
  preloaderDone: !firstVisit,
  setPreloaderDone: () => {
    try {
      sessionStorage.setItem('ens-preloaded', '1')
    } catch {
      /* private mode */
    }
    set({ preloaderDone: true })
  },
  lang: 'uz',
  setLang: (lang) => set({ lang }),
  drawerOpen: false,
  setDrawer: (drawerOpen) => set({ drawerOpen }),
  compareOpen: false,
  setCompareOpen: (compareOpen) => set({ compareOpen }),
  paletteOpen: false,
  setPalette: (paletteOpen) => set({ paletteOpen }),
  theme: currentTheme(),
  setTheme: (theme) => {
    applyTheme(theme)
    set({ theme })
  },
}))
