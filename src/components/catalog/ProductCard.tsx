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
import { Badge, Icon, IconButton, SpotlightCard } from '@/components/ui'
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
  const isList = view === 'list'
  return (
    <SpotlightCard
      as="article"
      className={clsx('flex h-full overflow-hidden', isList ? 'flex-row' : 'flex-row sm:flex-col')}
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
      <div
        className={clsx(
          'relative shrink-0 border-line bg-stage',
          isList ? 'w-[112px] border-r sm:w-[240px]' : 'w-[112px] border-r sm:aspect-[4/3] sm:w-auto sm:border-r-0 sm:border-b',
        )}
      >
        <div className={clsx('absolute inset-0 p-[10%] transition-opacity duration-300', live && 'sm:opacity-0')}>
          <BlueprintSketch params={p.generatorParams} />
        </div>
        {live && (
          <div className="absolute inset-0 max-sm:hidden">
            <ModelViewer product={p} mode="card" hovered={hover} label={p.marking} rootMargin="0px" priority={4} />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-[14px] text-muted">
            {t(`types.${p.type}`)}
            {p.circuits ? ` · ${t('common.circuitsN', { count: p.circuits })}` : ''}
          </p>
          {!p.verified && (
            <Badge tone="demo" title={t('common.demoHint')}>
              {t('common.demoBadge')}
            </Badge>
          )}
        </div>
        <h3 className="font-display mt-1 text-[28px] leading-none font-semibold uppercase sm:text-[32px]">
          <Link to={href} className="after:absolute after:inset-0 hover:text-accent focus-visible:outline-none [&:focus-visible]:after:outline-2 [&:focus-visible]:after:outline-accent">
            {p.marking}
          </Link>
        </h3>
        <dl className={clsx('mt-3 grid gap-x-4 gap-y-2', isList ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2')}>
          {params.map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="truncate text-[13px] text-subtle">{k}</dt>
              <dd className="truncate text-[16px] font-semibold text-text tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="relative z-[2] mt-auto flex flex-wrap items-center gap-2 pt-4">
          <Link
            to={href}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[4px] bg-accent px-3 text-[15px] font-semibold whitespace-nowrap text-bg transition-colors hover:bg-amber"
          >
            {t('common.details')} <Icon name="arrowRight" size={16} />
          </Link>
          <button
            type="button"
            onClick={a.toggleRequest}
            aria-pressed={a.inRequest}
            title={a.inRequest ? t('common.inRequest') : t('common.addToRequest')}
            className={clsx(
              'inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[4px] border px-3 text-[15px] font-semibold whitespace-nowrap transition-colors',
              a.inRequest ? 'border-amber bg-[rgba(255,178,36,0.1)] text-amber' : 'border-line-strong text-text hover:border-accent hover:text-accent',
            )}
          >
            {a.inRequest ? '✓ ' + t('common.inRequest') : '+ ' + t('common.addToRequest')}
          </button>
          <IconButton icon="compare" label={a.inCompare ? t('common.inCompare') : t('common.compare')} active={a.inCompare} aria-pressed={a.inCompare} onClick={a.toggleCompare} size={44} className="max-sm:hidden" />
        </div>
      </div>
    </SpotlightCard>
  )
}
