import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { lepProducts, productBySlug } from '@/data/products'
import { voltageClasses } from '@/data/categories'
import { REGIONS, filterLep } from '@/lib/filters'
import { productSummary } from '@/lib/format'
import { paths } from '@/lib/routes'
import { useLang } from '@/hooks/useLang'
import { useProductActions } from '@/hooks/useProductActions'
import { Badge, Button, Icon, RevealText, SectionLabel } from '@/components/ui'
import { LazyModelViewer as ModelViewer } from '@/components/three/lazy'
import { ExplodeControl } from '@/components/three/ExplodeControl'
import { SpecTable } from '@/components/three/SpecTable'
import { LazyBlueprintSketch as BlueprintSketch } from '@/components/three/lazy'
import { useExplode } from '@/components/three/useExplode'

const TYPES = ['oraliq', 'anker-burchak', 'otish', 'portal', 'erkin', 'uch-ustunli'] as const

function Chips<T extends string | number>({ label, value, options, onChange, render }: { label: string; value: T | null; options: readonly T[]; onChange: (v: T | null) => void; render?: (v: T) => string }) {
  const { t } = useTranslation()
  return (
    <fieldset>
      <legend className="t-label mb-2.5 text-[10px] text-muted">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {[null, ...options].map((o) => {
          const active = o === value
          return (
            <button
              key={String(o)}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o as T | null)}
              className={clsx(
                't-mono h-8 rounded-[2px] border px-2.5 text-[11.5px] transition-colors',
                active ? 'border-accent bg-[rgba(47,140,255,0.1)] text-text' : 'border-line text-muted hover:border-line-strong hover:text-text',
              )}
            >
              {o == null ? t('home.configurator.any') : render ? render(o as T) : String(o)}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

/** LEP konfiguratori: filtrlar (URL query'da), natijalar, sticky 3D + parametrlar */
export function Configurator() {
  const { t } = useTranslation()
  const { lang, to } = useLang()
  const [sp, setSp] = useSearchParams()
  const f = {
    v: sp.get('v') ? Number(sp.get('v')) : null,
    c: sp.get('c') ? Number(sp.get('c')) : null,
    t: sp.get('t'),
    ice: sp.get('ice'),
    wind: sp.get('wind'),
  }
  const set = (k: string, v: string | number | null) => {
    const n = new URLSearchParams(sp)
    if (v == null || v === '') n.delete(k)
    else n.set(k, String(v))
    if (k !== 'sel') n.delete('sel')
    setSp(n, { replace: true, preventScrollReset: true })
  }
  const results = useMemo(() => filterLep(lepProducts(), f), [f.v, f.c, f.t, f.ice, f.wind]) // eslint-disable-line react-hooks/exhaustive-deps
  const sel = productBySlug(sp.get('sel') ?? '') ?? results[0] ?? null
  const explode = useExplode(0)
  const anyFilter = f.v || f.c || f.t || f.ice || f.wind

  return (
    <section className="relative border-t border-line py-24 md:py-32" aria-labelledby="cfg-title" id="configurator">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel>{t('home.configurator.label')}</SectionLabel>
            <RevealText id="cfg-title" text={t('home.configurator.title')} className="t-h2 mt-5" />
          </div>
          <p className="text-muted lg:col-span-4 lg:col-start-9">{t('home.configurator.lead')}</p>
        </div>

        <div className="mt-12 grid gap-6 rounded-[4px] border border-line bg-surface p-5 md:grid-cols-2 md:p-6 xl:grid-cols-[1.4fr_0.7fr_1.6fr_1fr_1fr]">
          <Chips label={t('home.configurator.voltage')} value={f.v} options={voltageClasses} onChange={(v) => set('v', v)} />
          <Chips label={t('home.configurator.circuits')} value={f.c} options={[1, 2] as const} onChange={(v) => set('c', v)} />
          <Chips label={t('home.configurator.type')} value={f.t as (typeof TYPES)[number] | null} options={TYPES} onChange={(v) => set('t', v)} render={(v) => t(`types.${v}`)} />
          <Chips label={t('home.configurator.icing')} value={f.ice as (typeof REGIONS)[number] | null} options={REGIONS} onChange={(v) => set('ice', v)} />
          <Chips label={t('home.configurator.wind')} value={f.wind as (typeof REGIONS)[number] | null} options={REGIONS} onChange={(v) => set('wind', v)} />
        </div>
        <div className="mt-4 flex items-center justify-between">
          <p className="t-label text-[10.5px] text-muted" aria-live="polite">
            {t('common.results', { count: results.length })}
          </p>
          {anyFilter && (
            <button type="button" onClick={() => setSp(new URLSearchParams(), { replace: true, preventScrollReset: true })} className="t-label text-[10.5px] text-muted hover:text-amber">
              {t('common.reset')} ×
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <ul className="flex flex-col gap-2 lg:col-span-5 lg:max-h-[860px] lg:overflow-y-auto lg:pr-2" data-lenis-prevent aria-label={t('home.configurator.title')}>
            {results.length === 0 && (
              <li className="bg-blueprint rounded-[4px] border border-dashed border-line p-8 text-center text-muted">{t('home.configurator.empty')}</li>
            )}
            <AnimatePresence initial={false}>
              {results.map((p) => {
                const active = sel?.slug === p.slug
                return (
                  <motion.li key={p.slug} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => set('sel', p.slug)}
                      className={clsx(
                        'grid w-full grid-cols-[64px_1fr_auto] items-center gap-4 rounded-[2px] border p-3 text-left transition-colors',
                        active ? 'border-accent bg-[rgba(47,140,255,0.06)]' : 'border-line bg-surface hover:border-line-strong',
                      )}
                    >
                      <span className="bg-blueprint block h-16 w-16 rounded-[2px] border border-line p-1">
                        <BlueprintSketch params={p.generatorParams} />
                      </span>
                      <span className="min-w-0">
                        <span className="font-display block text-[24px] leading-none font-semibold uppercase">{p.marking}</span>
                        <span className="t-mono mt-1.5 block truncate text-[11px] text-muted">{productSummary(p, t, lang)}</span>
                      </span>
                      <span className="flex flex-col items-end gap-1.5">
                        {!p.verified && <Badge tone="demo">DEMO</Badge>}
                        <Icon name="arrowRight" size={15} className={active ? 'text-accent' : 'text-muted'} />
                      </span>
                    </button>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>

          <div className="lg:col-span-7">
            {sel && <SelectedPanel slug={sel.slug} explode={explode} to={to(paths.product(sel.category, sel.slug))} />}
          </div>
        </div>
      </div>
    </section>
  )
}

function SelectedPanel({ slug, explode, to }: { slug: string; explode: ReturnType<typeof useExplode>; to: string }) {
  const { t } = useTranslation()
  const p = productBySlug(slug)!
  const a = useProductActions(slug)
  return (
    <div className="lg:sticky lg:top-[calc(var(--header-h)+16px)]">
      <div className="relative h-[440px] overflow-hidden rounded-[4px] border border-line bg-stage md:h-[520px]">
        <ModelViewer key={slug} product={p} mode="detail" explode={explode.ref} label={t('viewer.canvasLabel', { name: p.marking })} priority={1} />
        <div className="pointer-events-none absolute top-4 left-4">
          <p className="t-label text-[10px] text-muted">{t('home.configurator.selected')}</p>
          <p className="font-display text-3xl leading-none font-semibold uppercase">{p.marking}</p>
        </div>
        <div className="glass absolute right-4 bottom-4 left-4 rounded-[2px] border border-line px-3 py-2">
          <ExplodeControl value={explode.target} onChange={explode.setTarget} />
        </div>
      </div>
      <div className="mt-4 grid gap-4 rounded-[4px] border border-line bg-surface p-5 md:grid-cols-[1fr_auto]">
        <div>
          <div className="mb-2 flex items-center gap-2">
            {p.verified ? <Badge tone="success">{t('common.verifiedBadge')}</Badge> : <Badge tone="demo" title={t('common.demoHint')}>{t('common.demoBadge')}</Badge>}
          </div>
          <SpecTable product={p} compact />
        </div>
        <div className="flex flex-row flex-wrap gap-2 md:w-[200px] md:flex-col">
          <Button onClick={a.toggleRequest} variant={a.inRequest ? 'ghost' : 'primary'} iconLeft={a.inRequest ? 'check' : 'plus'} className="flex-1 md:flex-none">
            {a.inRequest ? t('common.inRequest') : t('common.addToRequest')}
          </Button>
          <Button onClick={a.toggleCompare} variant="ghost" iconLeft={a.inCompare ? 'check' : 'compare'} className="flex-1 md:flex-none">
            {a.inCompare ? t('common.inCompare') : t('common.compare')}
          </Button>
          <Link to={to} className="t-label mt-2 inline-flex items-center gap-2 text-[11px] text-text hover:text-amber">
            {t('home.configurator.openProduct')} <Icon name="arrowRight" size={15} />
          </Link>
        </div>
      </div>
    </div>
  )
}
