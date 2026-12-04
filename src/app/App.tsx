import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { langFromPath, localePath, stripLang } from '@/lib/routes'
import { LANG_STORAGE_KEY, switchLang } from '@/lib/i18n'
import { destroySmoothScroll, initSmoothScroll } from '@/lib/scroll'
import { useOnline, useReducedMotion } from '@/hooks/useMedia'
import { useUI } from '@/store/useUI'
import { Toaster } from '@/components/ui'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { BackgroundFX } from '@/components/layout/BackgroundFX'
import { Cursor } from '@/components/layout/Cursor'
import { Preloader } from '@/components/layout/Preloader'
import { RequestDrawer } from '@/components/layout/RequestDrawer'
import { CompareBar, CompareModal } from '@/components/layout/CompareModal'
import { CommandPalette } from '@/components/layout/CommandPalette'
import { ErrorBoundary } from './ErrorBoundary'
import { AppRoutes } from './AppRoutes'

export function App() {
  const { t, i18n } = useTranslation()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const online = useOnline()
  const setLang = useUI((s) => s.setLang)
  const lang = langFromPath(pathname)

  // Lenis + ScrollTrigger (reduced-motion'da native scroll)
  useEffect(() => {
    initSmoothScroll(reduced)
    return () => destroySmoothScroll()
  }, [reduced])

  // URL → til
  useEffect(() => {
    if (i18n.language !== lang) void switchLang(lang)
    document.documentElement.lang = lang
    setLang(lang)
  }, [lang, i18n, setLang])

  // Birinchi kirishda saqlangan til (localStorage) — faqat prefikssiz manzilda
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY)
      if ((saved === 'ru' || saved === 'en') && langFromPath(window.location.pathname) === 'uz') {
        navigate(localePath(saved, stripLang(window.location.pathname)) + search, { replace: true })
      }
    } catch {
      /* noop */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <a href="#main" className="sr-only-focusable t-label fixed top-3 left-3 z-[400] rounded-[2px] bg-accent px-4 py-3 text-[11px] text-bg">
        {t('common.skip')}
      </a>
      <BackgroundFX />
      <Preloader />
      <Header />
      {!online && (
        <div role="status" className="t-label fixed inset-x-0 top-[var(--header-h)] z-[59] border-b border-amber/30 bg-[rgba(255,178,36,0.1)] px-4 py-2 text-center text-[10.5px] text-amber">
          {t('common.offline')}
        </div>
      )}
      <main id="main" tabIndex={-1} className="min-h-[100svh] outline-none">
        <ErrorBoundary>
          <AppRoutes />
        </ErrorBoundary>
      </main>
      <Footer />
      <Cursor />
      <Toaster />
      <RequestDrawer />
      <CompareModal />
      <CompareBar />
      <CommandPalette />
    </>
  )
}
