import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import type { Category } from '@/data/types'
import { products } from '@/data/products'
import { categories, voltageClasses } from '@/data/categories'
import { REGIONS, regionMatches } from '@/lib/filters'
import { matches } from '@/lib/search'
import { fmtKg, fmtM } from '@/lib/format'
import { useLang } from '@/hooks/useLang'
import { Seo } from '@/components/layout/Seo'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, Icon, IconButton, Tabs } from '@/components/ui'
import { ProductCard } from '@/components/catalog/ProductCard'
import { DualRange } from '@/components/catalog/DualRange'

const H_RANGE: [number, number] = [0, 50]
const M_RANGE: [number, number] = [0, 50000]

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={clsx(
        't-mono h-8 rounded-[2px] border px-2.5 text-[11.5px] transition-colors',
        active ? 'border-accent bg-[rgba(47,140,255,0.1)] text-text' : 'border-line text-muted hover:border-line-strong hover:text-text',
      )}
    >
      {children}
    </button>
  )
}

export default function Catalog() {
  const { t } = useTranslation()
  const { lang } = useLang()
  const [sp, setSp] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const cat = (sp.get('cat') as Category | null) ?? null
  const q = sp.get('q') ?? ''
  const v = sp.get('v') ? Number(sp.get('v')) : null
  const c = sp.get('c') ? Number(sp.get('c')) : null
  const type = sp.get('t')
  const ice = sp.get('ice')
  const wind = sp.get('wind')
  const hmin = Number(sp.get('hmin') ?? H_RANGE[0]), hmax = Number(sp.get('hmax') ?? H_RANGE[1])
  const mmin = Number(sp.get('mmin') ?? M_RANGE[0]), mmax = Number(sp.get('mmax') ?? M_RANGE[1])
  const h = useMemo<[number, number]>(() => [hmin, hmax], [hmin, hmax])
  const m = useMemo<[number, number]>(() => [mmin, mmax], [mmin, mmax])
  const view = (sp.get('view') as 'grid' | 'list') ?? 'grid'

  const update = (patch: Record<string, string | number | null>) => {
    const n = new URLSearchParams(sp)
    for (const [k, val] of Object.entries(patch)) {
      if (val == null || val === '') n.delete(k)
      else n.set(k, String(val))
    }
    setSp(n, { replace: true, preventScrollReset: true })
  }
  const reset = () => setSp(cat ? new URLSearchParams({ cat }) : new URLSearchParams(), { replace: true, preventScrollReset: true })

  const inCat = useMemo(() => (cat ? products.filter((p) => p.category === cat) : products), [cat])
  const typeOptions = useMemo(() => Array.from(new Set(inCat.map((p) => p.type))), [inCat])
  const isLep = cat === 'lep-tayanchlari' || (!cat && (v || c))
  const list = useMemo(
    () =>
      inCat.filter(
        (p) =>
          matches(`${p.marking} ${p.slug} ${t(`types.${p.type}`)} ${t(`categories.${p.category}.name`)}`, q) &&
          (!v || p.voltageClass === v) &&
          (!c || p.circuits === c) &&
          (!type || p.type === type) &&
          regionMatches(p.icingRegion, ice) &&
          regionMatches(p.windRegion, wind) &&
          (p.heightH == null || (p.heightH >= h[0] && p.heightH <= h[1])) &&
          (p.massWithZincKg == null || (p.massWithZincKg >= m[0] && p.massWithZincKg <= m[1])),
      ),
    [inCat, q, v, c, type, ice, wind, h, m, t],
  )
  const activeCount = [q, v, c, type, ice, wind, sp.get('hmin'), sp.get('hmax'), sp.get('mmin'), sp.get('mmax')].filter(Boolean).length

  const filters = (
    <div className="flex flex-col gap-7">
      <div>
        <label htmlFor="cat-search" className="t-label mb-2.5 block text-[10px] text-muted">
          {t('catalog.search')}
        </label>
        <div className="relative">
          <Icon name="search" size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input id="cat-search" type="search" value={q} onChange={(e) => update({ q: e.target.value })} placeholder={t('catalog.searchPh')} className="field pl-10 text-[14px]" />
        </div>
      </div>
      {(isLep || !cat) && (
        <fieldset>
          <legend className="t-label mb-2.5 text-[10px] text-muted">{t('home.configurator.voltage')}</legend>
          <div className="flex flex-wrap gap-1.5">
            {voltageClasses.map((x) => (
              <Chip key={x} active={v === x} onClick={() => update({ v: v === x ? null : x })}>
                {x}
              </Chip>
            ))}
          </div>
        </fieldset>
      )}
      {(isLep || !cat) && (
        <fieldset>
          <legend className="t-label mb-2.5 text-[10px] text-muted">{t('home.configurator.circuits')}</legend>
          <div className="flex gap-1.5">
            {[1, 2].map((x) => (
              <Chip key={x} active={c === x} onClick={() => update({ c: c === x ? null : x })}>
                {x}
              </Chip>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="t-label mb-2.5 text-[10px] text-muted">{t('home.configurator.type')}</legend>
        <div className="flex flex-wrap gap-1.5">
          {typeOptions.map((x) => (
            <Chip key={x} active={type === x} onClick={() => update({ t: type === x ? null : x })}>
              {t(`types.${x}`)}
            </Chip>
          ))}
        </div>
      </fieldset>
      {(isLep || !cat) && (
        <>
          <fieldset>
            <legend className="t-label mb-2.5 text-[10px] text-muted">{t('spec.icingRegion')}</legend>
            <div className="flex flex-wrap gap-1.5">
              {REGIONS.map((x) => (
                <Chip key={x} active={ice === x} onClick={() => update({ ice: ice === x ? null : x })}>
                  {x}
                </Chip>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="t-label mb-2.5 text-[10px] text-muted">{t('spec.windRegion')}</legend>
            <div className="flex flex-wrap gap-1.5">
              {REGIONS.map((x) => (
                <Chip key={x} active={wind === x} onClick={() => update({ wind: wind === x ? null : x })}>
                  {x}
                </Chip>
              ))}
            </div>
          </fieldset>
        </>
      )}
      <DualRange label={t('catalog.height')} min={H_RANGE[0]} max={H_RANGE[1]} step={0.5} value={h} onChange={([a, b]) => update({ hmin: a === H_RANGE[0] ? null : a, hmax: b === H_RANGE[1] ? null : b })} format={(n) => fmtM(n, lang)} />
      <DualRange label={t('catalog.mass')} min={M_RANGE[0]} max={M_RANGE[1]} step={100} value={m} onChange={([a, b]) => update({ mmin: a === M_RANGE[0] ? null : a, mmax: b === M_RANGE[1] ? null : b })} format={(n) => fmtKg(n, lang)} />
      {activeCount > 0 && (
        <Button variant="subtle" size="sm" iconLeft="close" onClick={reset}>
          {t('common.reset')}
        </Button>
      )}
    </div>
  )

  return (
    <>
      <Seo title={cat ? `${t(`categories.${cat}.name`)} — ${t('nav.catalog')}` : t('meta.catalog.title')} description={cat ? t(`categories.${cat}.desc`) : t('meta.catalog.description')} path={cat ? `/katalog?cat=${cat}` : '/katalog'} />
      <PageHeader label={t('catalog.label')} title={cat ? t(`categories.${cat}.name`) : t('catalog.title')} lead={cat ? t(`categories.${cat}.desc`) : t('catalog.lead')} />
      <div className="container-x">
        <Tabs
          label={t('nav.catalog')}
          value={(cat ?? 'all') as string}
          onChange={(val) => setSp(val === 'all' ? new URLSearchParams() : new URLSearchParams({ cat: val }), { replace: true, preventScrollReset: true })}
          items={[
            { value: 'all', label: t('catalog.allCategories'), count: products.length },
            ...categories.map((x) => ({ value: x.slug as string, label: t(`categories.${x.slug}.name`), count: products.filter((p) => p.category === x.slug).length })),
          ]}
          layoutId="cat-tabs"
        />
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3" aria-label={t('catalog.filters')}>
            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
              aria-controls="catalog-filters"
              className="t-label flex w-full items-center justify-between rounded-[2px] border border-line px-4 py-3 text-[11px] lg:hidden"
            >
              <span className="flex items-center gap-2">
                <Icon name="filter" size={15} /> {filtersOpen ? t('catalog.hideFilters') : t('catalog.showFilters')}
                {activeCount > 0 && <span className="text-amber">({activeCount})</span>}
              </span>
              <Icon name="arrowDown" size={15} className={clsx('transition-transform', filtersOpen && 'rotate-180')} />
            </button>
            <div id="catalog-filters" className={clsx('mt-4 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:mt-0 lg:block', filtersOpen ? 'block' : 'hidden')}>
              <p className="t-label mb-5 hidden text-[10px] text-text lg:block">{t('catalog.filters')}</p>
              {filters}
            </div>
          </aside>
          <div className="lg:col-span-9">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="t-label text-[10.5px] font-normal text-muted" aria-live="polite">
                {t('common.results', { count: list.length })}
              </h2>
              <div className="flex items-center gap-1" role="group" aria-label={t('catalog.view')}>
                <IconButton icon="grid" label={t('catalog.grid')} active={view === 'grid'} aria-pressed={view === 'grid'} onClick={() => update({ view: null })} size={36} />
                <IconButton icon="list" label={t('catalog.list')} active={view === 'list'} aria-pressed={view === 'list'} onClick={() => update({ view: 'list' })} size={36} />
              </div>
            </div>
            {list.length === 0 ? (
              <div className="bg-blueprint flex flex-col items-center rounded-[4px] border border-dashed border-line px-6 py-20 text-center">
                <svg width="140" height="120" viewBox="0 0 140 120" fill="none" aria-hidden="true">
                  <path d="M70 10L58 110M70 10L82 110M61 85h18M64 60h12M67 35h6M40 30h60" stroke="var(--c-line-strong)" strokeWidth="1.2" strokeDasharray="4 3" />
                  <circle cx="70" cy="62" r="34" stroke="var(--c-amber)" strokeOpacity="0.6" />
                  <path d="M94 86l18 18" stroke="var(--c-amber)" strokeOpacity="0.8" strokeWidth="2" />
                  <path d="M10 110h120" stroke="var(--c-accent)" strokeOpacity="0.5" strokeDasharray="6 3 1 3" />
                </svg>
                <h2 className="t-h3 mt-6">{t('catalog.emptyTitle')}</h2>
                <p className="mt-3 max-w-[46ch] text-muted">{t('catalog.emptyText')}</p>
                <Button variant="ghost" className="mt-6" iconLeft="reset" onClick={reset}>
                  {t('common.reset')}
                </Button>
              </div>
            ) : (
              <motion.ul layout className={clsx('grid gap-4', view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1')}>
                <AnimatePresence initial={false}>
                  {list.map((p) => (
                    <motion.li key={p.slug} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                      <ProductCard product={p} view={view} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
