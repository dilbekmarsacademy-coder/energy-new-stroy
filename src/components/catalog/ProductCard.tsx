import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import type { Product } from '@/data/types'
import { paths } from '@/lib/routes'
import { fmtKg, fmtM } from '@/lib/format'
import { useLang } from '@/hooks/useLang'
import { useIsTouch } from '@/hooks/useMedia'
import { useProductActions } from '@/hooks/useProductActions'
import { Badge, IconButton, SpotlightCard } from '@/components/ui'
import { LazyBlueprintSketch as BlueprintSketch } from '@/components/three/lazy'
import { LazyModelViewer as ModelViewer } from '@/components/three/lazy'

/** Katalog kartasi: hover'da mini 3D, marka, asosiy parametrlar (mono), taqqoslash va so'rov */
export function ProductCard({ product: p, view = 'grid' }: { product: Product; view?: 'grid' | 'list' }) {
  const { t } = useTranslation()
  const { lang, to } = useLang()
  const touch = useIsTouch()
  const a = useProductActions(p.slug)
  const [hover, setHover] = useState(false)
  const [live, setLive] = useState(false)
  const leaveT = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(leaveT.current), [])
  const href = to(paths.product(p.category, p.slug))
  const params: [string, string][] = [
    ...(p.voltageClass ? [[t('spec.voltage'), `${p.voltageClass} ${t('common.unitKv')}`] as [string, string]] : []),
    ['H', p.heightH != null ? `${fmtM(p.heightH, lang)} ${t('common.unitM')}` : '—'],
    ['L', p.baseSizeL != null ? `${fmtM(p.baseSizeL, lang)} ${t('common.unitM')}` : '—'],
    [t('spec.mass_generic'), p.massWithZincKg != null ? `${fmtKg(p.massWithZincKg, lang)} ${t('common.unitKg')}` : '—'],
  ]
  return (
    <SpotlightCard
      as="article"
      tilt={view === 'grid'}
      className={clsx('flex overflow-hidden', view === 'grid' ? 'flex-col' : 'flex-col sm:flex-row')}
      onPointerEnter={() => {
        if (touch) return
        clearTimeout(leaveT.current)
        setHover(true)
        setLive(true)
      }}
      onPointerLeave={() => {
        setHover(false)
        leaveT.current = setTimeout(() => setLive(false), 1200)
      }}
    >
      <div className={clsx('relative shrink-0 border-line bg-stage', view === 'grid' ? 'aspect-[4/3.4] border-b' : 'aspect-[4/3] border-b sm:aspect-auto sm:w-[260px] sm:border-r sm:border-b-0')}>
        <div className="bg-blueprint absolute inset-0 p-[10%]">
          <BlueprintSketch params={p.generatorParams} />
        </div>
        {live && (
          <div className="absolute inset-0">
            <ModelViewer product={p} mode="card" hovered={hover} label={p.marking} rootMargin="0px" priority={4} />
          </div>
        )}
        <div className="pointer-events-none absolute top-3 left-3 flex gap-1.5">
          {!p.verified ? <Badge tone="demo">DEMO</Badge> : <Badge tone="success">✓</Badge>}
          {p.circuits && <Badge>{t('common.circuitsN', { count: p.circuits })}</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="t-label text-[10px] text-muted">{t(`types.${p.type}`)}</p>
        <h3 className="font-display mt-1.5 text-[30px] leading-none font-semibold uppercase">
          <Link to={href} className="after:absolute after:inset-0 hover:text-amber focus-visible:outline-none [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-accent">
            {p.marking}
          </Link>
        </h3>
        <dl className={clsx('mt-4 grid gap-x-4 gap-y-1.5', view === 'list' ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2')}>
          {params.map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="t-label truncate text-[9.5px] text-subtle">{k}</dt>
              <dd className="t-mono truncate text-[12.5px] text-text">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="relative z-[2] mt-auto flex items-center gap-2 pt-5">
          <button
            type="button"
            onClick={a.toggleRequest}
            aria-pressed={a.inRequest}
            className={clsx(
              't-label inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-[2px] border text-[10px] transition-colors',
              a.inRequest ? 'border-amber/60 text-amber' : 'border-line text-text hover:border-accent hover:text-accent',
            )}
          >
            {a.inRequest ? '✓ ' + t('common.inRequest') : '+ ' + t('common.addToRequest')}
          </button>
          <IconButton icon="compare" label={a.inCompare ? t('common.inCompare') : t('common.compare')} active={a.inCompare} aria-pressed={a.inCompare} onClick={a.toggleCompare} size={36} />
        </div>
      </div>
    </SpotlightCard>
  )
}
