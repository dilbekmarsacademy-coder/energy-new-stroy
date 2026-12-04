import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import type { Lang } from '@/data/types'
import { categories } from '@/data/categories'
import { productBySlug } from '@/data/products'
import { LANGS, localePath, paths, stripLang } from '@/lib/routes'
import { LANG_STORAGE_KEY, switchLang } from '@/lib/i18n'
import { ThemeToggle } from './ThemeToggle'
import { useLang } from '@/hooks/useLang'
import { useUI } from '@/store/useUI'
import { useRequestList } from '@/store/useRequestList'
import { getLenis } from '@/lib/scroll'
import { ButtonLink, Icon, IconButton, Logo } from '@/components/ui'
import { LazyModelViewer as ModelViewer } from '@/components/three/lazy'
import { MobileMenu } from './MobileMenu'

export function LangSwitcher({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  const change = (l: Lang) => {
    if (l === lang) return
    try {
      localStorage.setItem(LANG_STORAGE_KEY, l)
    } catch {
      /* noop */
    }
    const target = localePath(l, stripLang(pathname)) + search + hash
    void switchLang(l).then(() => navigate(target))
  }
  return (
    <div role="group" aria-label={t('nav.language')} className={clsx('flex items-center rounded-[2px] border border-line p-0.5', className)}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === lang}
          onClick={() => change(l)}
          className={clsx('h-9 min-w-10 rounded-[3px] px-2 text-[14px] font-semibold transition-colors', l === lang ? 'bg-surface-2 text-text' : 'text-muted hover:text-text')}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export function Header() {
  const { t } = useTranslation()
  const { to } = useLang()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [mega, setMega] = useState(false)
  const [hoverCat, setHoverCat] = useState(categories[2].slug)
  const menuOpen = useUI((s) => s.menuOpen)
  const setMenu = useUI((s) => s.setMenu)
  const setDrawer = useUI((s) => s.setDrawer)
  const setPalette = useUI((s) => s.setPalette)
  const count = useRequestList((s) => s.items.length)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    const onScroll = () => setScrolled(Math.max(window.scrollY, getLenis()?.scroll ?? 0) > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    setMega(false)
    setMenu(false)
  }, [pathname, setMenu])

  const openMega = () => {
    clearTimeout(closeTimer.current)
    setMega(true)
  }
  const closeMega = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setMega(false), 160)
  }

  const nav = [
    { to: paths.company, label: t('nav.company') },
    { to: paths.projects, label: t('nav.projects') },
    { to: paths.contact, label: t('nav.contact') },
  ]
  const preview = productBySlug(categories.find((c) => c.slug === hoverCat)!.previewSlug)!
  const isHome = stripLang(pathname) === '/'
  const solid = scrolled || mega || menuOpen || !isHome

  return (
    <>
      <header
        className={clsx(
          'fixed inset-x-0 top-0 z-[60] transition-[background,border-color,backdrop-filter] duration-500',
          solid ? 'border-b border-line bg-[rgb(var(--bg-rgb)/0.96)] backdrop-blur-md shadow-[0_1px_8px_rgba(0,0,0,0.06)]' : 'border-b border-transparent bg-transparent',
        )}
        onKeyDown={(e) => e.key === 'Escape' && setMega(false)}
      >
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-4">
          <Link to={to('/')} className="relative z-[2] shrink-0 rounded-[2px]">
            <Logo />
          </Link>

          <nav aria-label={t('nav.main')} className="hidden items-center gap-1 lg:flex">
            <div onPointerEnter={openMega} onPointerLeave={closeMega} className="relative">
              <NavLink
                to={to(paths.catalog)}
                className={({ isActive }) => clsx('inline-flex h-11 items-center gap-1.5 px-4 text-[16px] font-medium transition-colors', isActive || mega ? 'text-text' : 'text-muted hover:text-text')}
                aria-haspopup="true"
                aria-expanded={mega}
                onFocus={openMega}
              >
                {t('nav.catalog')}
                <svg width="11" height="7" viewBox="0 0 9 6" aria-hidden="true" className={clsx('transition-transform duration-300', mega && 'rotate-180')}>
                  <path d="M1 1l3.5 3.5L8 1" stroke="currentColor" fill="none" strokeWidth="1.3" />
                </svg>
              </NavLink>
            </div>
            {nav.map((n) => (
              <NavLink key={n.to} to={to(n.to)} className={({ isActive }) => clsx('relative inline-flex h-11 items-center px-4 text-[16px] font-medium transition-colors', isActive ? 'text-text' : 'text-muted hover:text-text')}>
                {({ isActive }) => (
                  <>
                    {n.label}
                    {isActive && <span className="absolute inset-x-4 bottom-1 h-[2px] bg-accent" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="relative z-[2] flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPalette(true)}
              title={t('nav.search')}
              className="hidden h-11 items-center gap-2 rounded-[4px] border border-line px-3.5 text-muted transition-colors hover:border-line-strong hover:text-text md:inline-flex"
            >
              <Icon name="search" size={18} />
              <span className="hidden text-[15px] xl:inline">{t('nav.search').split(' (')[0]}</span><span className="sr-only xl:hidden">{t('nav.search')}</span>
            </button>
            <ThemeToggle />
            <LangSwitcher className="hidden md:flex" />
            <AnimatePresence>
              {count > 0 && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  type="button"
                  onClick={() => setDrawer(true)}
                  aria-label={t('nav.requestList', { count })}
                  className="relative inline-flex h-10 items-center gap-2 rounded-[2px] border border-amber/50 px-3 text-amber transition-colors hover:bg-[rgba(255,178,36,0.08)]"
                >
                  <Icon name="file" size={16} />
                  <motion.span key={count} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="t-mono text-[14px]">
                    {count}
                  </motion.span>
                </motion.button>
              )}
            </AnimatePresence>
            <ButtonLink to={to(paths.contact)} size="sm" magnetic className="max-sm:hidden">
              {t('common.sendRequest')}
            </ButtonLink>
            <IconButton
              icon={menuOpen ? 'close' : 'menu'}
              label={menuOpen ? t('nav.menuClose') : t('nav.menuOpen')}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenu(!menuOpen)}
              className="lg:hidden"
            />
          </div>
        </div>

        {/* Mega-menyu */}
        <AnimatePresence>
          {mega && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onPointerEnter={openMega}
              onPointerLeave={closeMega}
              className="absolute inset-x-0 top-full hidden border-b border-line bg-[rgb(var(--bg-rgb)/0.97)] backdrop-blur-xl lg:block"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) closeMega()
              }}
            >
              <div className="container-x grid grid-cols-12 gap-8 py-8">
                <div className="col-span-7">
                  <p className="t-label mb-4 text-[13px] text-muted">{t('header.megaTitle')}</p>
                  <ul className="divide-y divide-line border-y border-line">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link
                          to={to(`${paths.catalog}?cat=${c.slug}`)}
                          onPointerEnter={() => setHoverCat(c.slug)}
                          onFocus={() => setHoverCat(c.slug)}
                          className="group/mi grid grid-cols-[48px_1fr_auto] items-center gap-4 py-3.5"
                        >
                          <span className={clsx('t-mono text-[14px] transition-colors', hoverCat === c.slug ? 'text-accent' : 'text-muted')}>{c.index}</span>
                          <span>
                            <span className="font-display block text-[26px] leading-none font-semibold uppercase transition-colors group-hover/mi:text-text">{t(`categories.${c.slug}.name`)}</span>
                            <span className="mt-1 block text-[15px] text-muted">{t(`categories.${c.slug}.short`)}</span>
                          </span>
                          <Icon name="arrowRight" className={clsx('transition-all duration-500', hoverCat === c.slug ? 'translate-x-0 text-amber opacity-100' : '-translate-x-2 opacity-0')} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link to={to(paths.catalog)} className="t-label mt-5 inline-flex items-center gap-2 text-[13px] text-text hover:text-amber">
                    {t('header.megaAll')} <Icon name="arrowRight" size={15} />
                  </Link>
                </div>
                <div className="col-span-5">
                  <div className="relative h-[340px] overflow-hidden rounded-[4px] border border-line bg-stage">
                    <ModelViewer key={preview.slug} product={preview} mode="card" hovered label={t(`categories.${hoverCat}.name`)} priority={3} rootMargin="0px" />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                      <span className="t-label text-[13px] text-muted">{t('header.megaPreview')} · {preview.marking}</span>
                      <span className="t-mono text-[13px] text-accent">{categories.find((c) => c.slug === hoverCat)?.spec}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <MobileMenu />
    </>
  )
}
