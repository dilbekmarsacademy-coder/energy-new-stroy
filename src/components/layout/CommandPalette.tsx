import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { products } from '@/data/products'
import { paths } from '@/lib/routes'
import { matches } from '@/lib/search'
import { lockScroll } from '@/lib/scroll'
import { productSummary } from '@/lib/format'
import { useLang } from '@/hooks/useLang'
import { useUI } from '@/store/useUI'
import { Icon } from '@/components/ui'

interface Item {
  id: string
  group: 'pages' | 'models'
  label: string
  hint: string
  path: string
}

/** Cmd/Ctrl+K: barcha sahifalar va modellar bo'yicha qidiruv, klaviatura navigatsiyasi */
export function CommandPalette() {
  const { t } = useTranslation()
  const { lang, to } = useLang()
  const navigate = useNavigate()
  const open = useUI((s) => s.paletteOpen)
  const setOpen = useUI((s) => s.setPalette)
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const listId = useId()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!useUI.getState().paletteOpen)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  useEffect(() => {
    if (!open) return
    setQ('')
    setIdx(0)
    lockScroll(true)
    const tm = setTimeout(() => input.current?.focus(), 30)
    return () => {
      clearTimeout(tm)
      lockScroll(false)
    }
  }, [open])

  const all: Item[] = useMemo(
    () => [
      { id: 'p-home', group: 'pages', label: t('nav.home'), hint: '/', path: '/' },
      { id: 'p-cat', group: 'pages', label: t('nav.catalog'), hint: paths.catalog, path: paths.catalog },
      { id: 'p-company', group: 'pages', label: t('nav.company'), hint: paths.company, path: paths.company },
      { id: 'p-projects', group: 'pages', label: t('nav.projects'), hint: paths.projects, path: paths.projects },
      { id: 'p-contact', group: 'pages', label: t('nav.contact'), hint: paths.contact, path: paths.contact },
      ...(['metal-konstruksiyalar', 'metall-kopriklar', 'lep-tayanchlari', 'yoritish-tayanchlari', 'machtalar'] as const).map((c) => ({
        id: 'c-' + c,
        group: 'pages' as const,
        label: `${t('nav.catalog')} · ${t(`categories.${c}.name`)}`,
        hint: t(`categories.${c}.short`),
        path: `${paths.catalog}?cat=${c}`,
      })),
      ...products.map((p) => ({
        id: 'm-' + p.slug,
        group: 'models' as const,
        label: p.marking,
        hint: productSummary(p, t, lang),
        path: paths.product(p.category, p.slug),
      })),
    ],
    [t, lang],
  )
  const results = useMemo(() => {
    const r = all.filter((i) => matches(`${i.label} ${i.hint} ${i.id}`, q))
    return q ? r.slice(0, 40) : r.filter((i) => i.group === 'pages').concat(r.filter((i) => i.group === 'models').slice(0, 8))
  }, [all, q])

  const go = (i: Item) => {
    setOpen(false)
    navigate(to(i.path))
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIdx((i) => Math.min(results.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIdx((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' && results[idx]) go(results[idx])
    else if (e.key === 'Escape') setOpen(false)
  }
  useEffect(() => {
    document.getElementById(`${listId}-${idx}`)?.scrollIntoView({ block: 'nearest' })
  }, [idx, listId])

  let lastGroup = ''
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center px-3 pt-[12vh]" data-lenis-prevent>
          <motion.div className="absolute inset-0 bg-[var(--c-backdrop)] backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('palette.label')}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[640px] overflow-hidden rounded-[4px] border border-line bg-surface shadow-[0_40px_120px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Icon name="search" className="text-muted" />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setIdx(0)
                }}
                onKeyDown={onKey}
                placeholder={t('palette.placeholder')}
                aria-label={t('palette.placeholder')}
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={results[idx] ? `${listId}-${idx}` : undefined}
                className="h-14 flex-1 bg-transparent text-[16px] text-text outline-none placeholder:text-[var(--c-placeholder)]"
              />
              <kbd className="t-label rounded-[2px] border border-line px-1.5 py-0.5 text-[9.5px] text-muted">ESC</kbd>
            </div>
            <ul id={listId} role="listbox" aria-label={t('palette.label')} className="max-h-[52vh] overflow-y-auto py-2">
              {results.length === 0 && <li className="px-5 py-10 text-center text-muted">{t('palette.empty')}</li>}
              {results.map((r, i) => {
                const header = r.group !== lastGroup
                lastGroup = r.group
                return (
                  <li key={r.id} role="presentation">
                    {header && <p className="t-label px-5 pt-3 pb-1.5 text-[9.5px] text-muted">{t(`palette.${r.group}`)}</p>}
                    <div
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={i === idx}
                      onPointerMove={() => setIdx(i)}
                      onClick={() => go(r)}
                      className={clsx('mx-2 flex cursor-pointer items-center justify-between gap-4 rounded-[2px] px-3 py-2.5', i === idx ? 'bg-surface-2 text-text' : 'text-text/85')}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon name={r.group === 'models' ? 'cube' : 'arrowRight'} size={16} className={i === idx ? 'text-accent' : 'text-muted'} />
                        <span className={clsx('truncate', r.group === 'models' && 't-mono text-[14px]')}>{r.label}</span>
                      </span>
                      <span className="t-mono truncate text-[11px] text-muted">{r.hint}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="t-label border-t border-line px-5 py-3 text-[9.5px] text-muted">{t('palette.hint')}</p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
