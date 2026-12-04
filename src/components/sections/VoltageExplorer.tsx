import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import type { GeneratorParams } from '@/data/types'
import { voltageClasses, voltageTypical } from '@/data/categories'
import { productBySlug } from '@/data/products'
import { discsFor } from '@/lib/three/insulators'
import { fmtKg, fmtM } from '@/lib/format'
import { paths } from '@/lib/routes'
import { gsap } from '@/lib/scroll'
import { useLang } from '@/hooks/useLang'
import { useReducedMotion } from '@/hooks/useMedia'
import { Icon, RevealText, SectionLabel } from '@/components/ui'
import { LazyModelViewer as ModelViewer } from '@/components/three/lazy'

type KV = (typeof voltageClasses)[number]

/** Har kV sinfi uchun morf qilinadigan parametrlar (oraliq/erkin tayanch) */
function paramsFor(kv: KV) {
  const p = productBySlug(voltageTypical[kv].slug)!
  const g = p.generatorParams as Extract<GeneratorParams, { kind: 'latticeTower' }>
  return { voltage: kv as number, H: g.H, h: g.h, L: g.L, t0: g.traverseLengths[0], t1: g.traverseLengths[1] ?? g.traverseLengths[0], goblet: g.variant === 'erkin' }
}

/** Kuchlanish tanlagich: 3D tayanch balandligi, traversa kengligi va izolyatorlar soni morf bo'ladi */
export function VoltageExplorer() {
  const { t } = useTranslation()
  const { lang, to } = useLang()
  const reduced = useReducedMotion()
  const [kv, setKv] = useState<KV>(110)
  const [state, setState] = useState(() => paramsFor(110))
  const anim = useRef({ ...paramsFor(110) })
  const tween = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    const target = paramsFor(kv)
    tween.current?.kill()
    if (reduced) {
      anim.current = { ...target }
      setState(target)
      return
    }
    // topologiya (oraliq ↔ ryumka) o'zgarsa — darhol, aks holda silliq morf
    if (anim.current.goblet !== target.goblet) anim.current = { ...anim.current, goblet: target.goblet, L: target.L, t0: target.t0, t1: target.t1 }
    let last = 0
    tween.current = gsap.to(anim.current, {
      voltage: target.voltage,
      H: target.H,
      h: target.h,
      L: target.L,
      t0: target.t0,
      t1: target.t1,
      duration: 0.9,
      ease: 'power3.inOut',
      onUpdate: () => {
        const now = performance.now()
        if (now - last < 45) return // ~22 marta/s geometriya qayta generatsiyasi
        last = now
        setState({ ...anim.current })
      },
      onComplete: () => setState({ ...target }),
    })
  }, [kv, reduced])

  const params = useMemo<GeneratorParams>(
    () => ({
      kind: 'latticeTower',
      voltage: Math.round(state.voltage) as 35,
      circuits: 1,
      variant: state.goblet ? 'erkin' : 'oraliq',
      H: +state.H.toFixed(2),
      h: +state.h.toFixed(2),
      L: +state.L.toFixed(2),
      traverseLengths: [+state.t0.toFixed(2), +state.t1.toFixed(2)],
    }),
    [state],
  )
  const typ = voltageTypical[kv]
  const product = productBySlug(typ.slug)!
  const maxH = 50
  const pct = (m: number) => `${(m / maxH) * 100}%`

  return (
    <section className="relative py-24 md:py-36" aria-labelledby="kv-title">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel>{t('home.voltage.label')}</SectionLabel>
            <RevealText id="kv-title" text={t('home.voltage.title')} className="t-h2 mt-5" />
          </div>
          <p className="text-muted lg:col-span-4 lg:col-start-9">{t('home.voltage.lead')}</p>
        </div>

        {/* segmentli slayder */}
        <div role="radiogroup" aria-label={t('home.voltage.selector')} className="mt-12 grid grid-cols-3 border-t border-l border-line sm:grid-cols-6">
          {voltageClasses.map((v, i) => {
            const active = v === kv
            return (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setKv(v)}
                onKeyDown={(e) => {
                  const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
                  if (!d) return
                  e.preventDefault()
                  const n = voltageClasses[(i + d + voltageClasses.length) % voltageClasses.length]
                  setKv(n)
                  ;(e.currentTarget.parentElement?.children[voltageClasses.indexOf(n)] as HTMLElement)?.focus()
                }}
                className={clsx(
                  'group/kv relative flex flex-col items-start gap-1 border-r border-b border-line px-4 py-5 text-left transition-colors',
                  active ? 'bg-surface-2' : 'hover:bg-surface',
                )}
              >
                <span className={clsx('font-display text-[clamp(28px,3vw,44px)] leading-none font-semibold', active ? 'text-text' : 'text-muted group-hover/kv:text-text')}>{v}</span>
                <span className="t-label text-[10px] text-muted">{t('common.unitKv')}</span>
                <span className={clsx('absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent transition-transform duration-500', active ? 'scale-x-100' : 'scale-x-0')} />
              </button>
            )
          })}
        </div>

        <div className="mt-px grid border border-t-0 border-line lg:grid-cols-12">
          <div className="relative h-[480px] border-b border-line bg-stage lg:col-span-7 lg:h-[640px] lg:border-r lg:border-b-0">
            <ModelViewer params={params} live mode="hero" autoRotate={!reduced} frameSize={[32, 47, 10]} label={`${kv} kV`} priority={1} />
            <div className="pointer-events-none absolute top-5 left-5 flex flex-col gap-1">
              <span className="t-label text-[10px] text-muted">{t('home.voltage.selector')}</span>
              <span className="font-display text-5xl leading-none font-semibold">
                {kv} <span className="text-2xl text-muted">{t('common.unitKv')}</span>
              </span>
            </div>
          </div>
          <div className="grid lg:col-span-5 lg:grid-rows-[1fr_auto]">
            {/* masshtab shkalasi */}
            <div className="relative flex gap-6 border-b border-line p-6 md:p-8">
              <div className="relative h-[300px] flex-1" aria-hidden="true">
                {[0, 10, 20, 30, 40, 50].map((m) => (
                  <div key={m} className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: pct(m) }}>
                    <span className="t-mono w-8 text-right text-[10px] text-muted">{m}</span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                ))}
                <div className="absolute inset-y-0 right-0 left-12 flex items-end justify-around">
                  {/* odam */}
                  <svg viewBox="0 0 20 60" className="w-3" style={{ height: pct(1.8) }} preserveAspectRatio="none">
                    <circle cx="10" cy="6" r="5" fill="var(--c-muted)" />
                    <path d="M4 14h12l-2 22h-2l-1 24H9L8 36H6z" fill="var(--c-muted)" />
                  </svg>
                  {/* 9 qavatli bino */}
                  <div className="relative w-[18%] border border-line-strong bg-surface-2" style={{ height: pct(30) }}>
                    <div className="absolute inset-1 grid grid-cols-3 grid-rows-9 gap-1">
                      {Array.from({ length: 27 }).map((_, i) => (
                        <span key={i} className="bg-[rgb(var(--muted-rgb)/0.14)]" />
                      ))}
                    </div>
                  </div>
                  {/* tayanch balandligi */}
                  <div className="relative flex w-[16%] flex-col items-center justify-end transition-[height] duration-700 ease-[var(--ease-out)]" style={{ height: pct(typ.H) }}>
                    <span className="t-mono absolute -top-6 text-[11px] whitespace-nowrap text-amber">H {fmtM(typ.H, lang)}</span>
                    <svg viewBox="0 0 20 100" preserveAspectRatio="none" className="h-full w-full">
                      <path d="M10 0L4 100M10 0L16 100M5 80h10M6 55h8M7 30h6M2 22h16" stroke="var(--c-accent)" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
                    </svg>
                  </div>
                </div>
              </div>
              <ul className="t-label flex w-[110px] flex-col justify-end gap-3 text-[10px] text-muted">
                <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-muted" />{t('home.voltage.human')}</li>
                <li className="flex items-center gap-2"><span className="h-2 w-2 bg-line-strong" />{t('home.voltage.building')}</li>
                <li className="flex items-center gap-2"><span className="h-2 w-2 bg-accent" />{product.marking}</li>
              </ul>
            </div>
            <div className="p-6 md:p-8">
              <p className="min-h-[3.2em] text-[16px] text-text/90" aria-live="polite">{t(`home.voltage.notes.${kv}`)}</p>
              <dl className="mt-6 grid grid-cols-2 gap-px border border-line bg-line">
                {[
                  [t('home.voltage.typicalH'), `${fmtM(typ.H, lang)} ${t('common.unitM')}`],
                  [t('home.voltage.typicalL'), `${fmtM(typ.L, lang)} ${t('common.unitM')}`],
                  [t('home.voltage.typicalMass'), `${fmtKg(typ.mass, lang)} ${t('common.unitKg')}`],
                  [t('home.voltage.discs'), `× ${discsFor(kv)}`],
                ].map(([k, v]) => (
                  <div key={k} className="bg-bg p-4">
                    <dt className="t-label text-[9.5px] text-muted">{k}</dt>
                    <dd className="t-mono mt-2 text-[16px] text-text">{v}</dd>
                  </div>
                ))}
              </dl>
              <Link to={to(paths.product(product.category, product.slug))} className="t-label mt-6 inline-flex items-center gap-2 text-[11px] hover:text-amber">
                {t('home.voltage.open')} · {product.marking} <Icon name="arrowRight" size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
