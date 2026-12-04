export type Theme = 'dark' | 'light'
export const THEME_KEY = 'ens-theme'

/** index.html dagi kichik skript sahifa chizilishidan oldin data-theme ni o'rnatadi; bu yerda faqat o'qiymiz */
export function currentTheme(): Theme {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function applyTheme(t: Theme, animate = true) {
  const root = document.documentElement
  if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('theme-anim')
    window.setTimeout(() => root.classList.remove('theme-anim'), 500)
  }
  root.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'light' ? '#F3F5F8' : '#05080F')
  try {
    localStorage.setItem(THEME_KEY, t)
  } catch {
    /* private mode */
  }
}
