import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { paths } from '@/lib/routes'
import { lockScroll } from '@/lib/scroll'
import { useLang } from '@/hooks/useLang'
import { useUI } from '@/store/useUI'
import { ButtonLink, Icon } from '@/components/ui'
import { LangSwitcher } from './Header'

/** Mobil to'liq ekranli menyu (havolalar ketma-ket — stagger animatsiya) */
export function MobileMenu() {
  const { t } = useTranslation()
  const { to } = useLang()
  const open = useUI((s) => s.menuOpen)
  const setMenu = useUI((s) => s.setMenu)
  const setPalette = useUI((s) => s.setPalette)
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, setMenu])
  const links = [
    { to: '/', label: t('nav.home') },
    { to: paths.catalog, label: t('nav.catalog') },
    { to: paths.company, label: t('nav.company') },
    { to: paths.projects, label: t('nav.projects') },
    { to: paths.contact, label: t('nav.contact') },
  ]
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          className="fixed inset-0 z-[55] flex flex-col bg-bg pt-[var(--header-h)] lg:hidden"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          data-lenis-prevent
        >
          <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
          <nav aria-label={t('nav.main')} className="container-x relative flex-1 overflow-y-auto py-8">
            <ul className="border-t border-line">
              {links.map((l, i) => (
                <motion.li
                  key={l.to}
                  className="overflow-hidden border-b border-line"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.7, delay: 0.15 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link to={to(l.to)} onClick={() => setMenu(false)} className="flex items-center justify-between py-4">
                    <span className="flex items-baseline gap-4">
                      <span className="t-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
                      <span className="font-display text-[44px] leading-none font-semibold uppercase">{l.label}</span>
                    </span>
                    <Icon name="arrowUpRight" className="text-muted" />
                  </Link>
                </motion.li>
              ))}
            </ul>
            <motion.div className="mt-8 flex flex-wrap items-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
              <LangSwitcher />
              <button
                type="button"
                onClick={() => {
                  setMenu(false)
                  setPalette(true)
                }}
                className="t-label inline-flex h-10 items-center gap-2 rounded-[2px] border border-line px-3 text-[11px] text-muted"
              >
                <Icon name="search" size={16} /> {t('palette.placeholder').replace('…', '')}
              </button>
            </motion.div>
          </nav>
          <div className="container-x relative border-t border-line py-5">
            <ButtonLink to={to(paths.contact)} className="w-full" icon="arrowRight" onClick={() => setMenu(false)}>
              {t('common.sendRequest')}
            </ButtonLink>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
