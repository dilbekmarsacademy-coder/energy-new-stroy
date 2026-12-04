import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import type { Product } from '@/data/types'
import type { Finish } from '@/lib/three/materials'
import { fmtM } from '@/lib/format'
import { useLang } from '@/hooks/useLang'
import { useIsTouch } from '@/hooks/useMedia'
import { IconButton, Icon } from '@/components/ui'
import { ModelViewer } from './ModelViewer'
import { ExplodeControl } from './ExplodeControl'
import { MaterialSwitcher } from './MaterialSwitcher'
import { useDrawing } from './DrawingExport'
import { SpecTable } from './SpecTable'
import { useExplode } from './useExplode'

/**
 * To'liq interaktiv ko'rinish: ModelViewer + ViewerToolbar + ExplodeControl + Hotspots (yon panel)
 * + MaterialSwitcher + MeasureOverlay + DrawingExport + ekran o'quvchi uchun parametr jadvali.
 */
export function ProductViewer({ product, className, priority = 2, onStats }: { product: Product; className?: string; priority?: number; onStats?: (s: { calls: number; triangles: number; instances: number }) => void }) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const touch = useIsTouch()
  const explode = useExplode(0)
  const [finish, setFinish] = useState<Finish>('galvanized')
  const [ral, setRal] = useState('#C5C7C4')
  const [hotspots, setHotspots] = useState(false)
  const [measure, setMeasure] = useState(false)
  const [rotate, setRotate] = useState(true)
  const [selected, setSelected] = useState<string | null>(null)
  const [resetKey, setResetKey] = useState(0)
  const [popover, setPopover] = useState<'material' | 'drawing' | null>(null)
  const [hint, setHint] = useState(false)
  const drawing = useDrawing(product)
  const root = useRef<HTMLDivElement>(null)
  const zoom = useRef<((factor: number) => void) | null>(null)
  const [fullscreen, setFullscreen] = useState(false)
  useEffect(() => {
    const on = () => setFullscreen(document.fullscreenElement === root.current)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const canFullscreen = typeof document !== 'undefined' && !!document.fullscreenEnabled
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void root.current?.requestFullscreen().catch(() => {})
  }

  useEffect(() => {
    setSelected(null)
    explode.setTarget(0, false)
    setResetKey((k) => k + 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.slug])

  const selectedKey = selected?.replace(/-(l|r|\d)$/, '').replace(/^traverse.*/, 'traverse')
  const partKey = selected ? partKeyOf(product, selected) : null

  const reset = useCallback(() => {
    explode.setTarget(0)
    setSelected(null)
    setResetKey((k) => k + 1)
  }, [explode])

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input,textarea,select')) return
    const k = e.key.toLowerCase()
    if (k === 'e') explode.setTarget(explode.target > 0.5 ? 0 : 1)
    else if (k === 'm') setMeasure((v) => !v)
    else if (k === 'h') setHotspots((v) => !v)
    else if (k === '+' || k === '=') zoom.current?.(0.72)
    else if (k === '-' || k === '_') zoom.current?.(1.38)
    else if (k === 'f' && canFullscreen) toggleFullscreen()
    else if (k === 'r') reset()
    else if (k === 'd') void drawing.svg()
    else if (k === 'escape') {
      setSelected(null)
      setPopover(null)
    } else return
    e.preventDefault()
  }

  return (
    <div
      ref={root}
      role="group"
      aria-label={t('viewer.canvasLabel', { name: product.marking })}
      tabIndex={-1}
      className={clsx('relative isolate flex flex-col outline-none [&:fullscreen]:bg-bg [&:fullscreen]:p-4', className)}
      onKeyDown={onKey}
      // OrbitControls pointerdown'da preventDefault qiladi — klaviatura yorliqlari ishlashi uchun fokusni qo'lda beramiz
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).tagName === 'CANVAS') root.current?.focus({ preventScroll: true })
      }}
    >
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[4px] border border-line bg-stage">
        <ModelViewer
          product={product}
          mode="detail"
          priority={priority}
          explode={explode.ref}
          finish={finish}
          ral={ral}
          autoRotate={rotate}
          showHotspots={hotspots}
          showMeasure={measure}
          selectedPart={selected}
          onSelectPart={setSelected}
          resetKey={resetKey}
          zoomRef={zoom}
          partLabel={(k) => t(`parts.${k}.label`)}
          dimLabel={(k, v) => `${k} = ${fmtM(v, lang)} ${t('common.unitM')}`}
          label={t('viewer.canvasLabel', { name: product.marking })}
          onStats={onStats}
          overlay={
            touch && (
              <div
                className="absolute inset-0"
                onTouchStart={(e) => {
                  if (e.touches.length === 1) {
                    setHint(true)
                    setTimeout(() => setHint(false), 1600)
                  }
                }}
                style={{ pointerEvents: 'none' }}
              />
            )
          }
        />
        {/* yuqori chap: marka */}
        <div className="pointer-events-none absolute top-4 left-4 flex flex-col gap-1">
          <span className="t-label text-[13px] text-muted">{t(`categories.${product.category}.name`)}</span>
          <span className="font-display text-2xl font-semibold tracking-wide text-text uppercase">{product.marking}</span>
        </div>

        {/* Toolbar */}
        <div
          role="toolbar"
          aria-label={t('viewer.toolbar')}
          aria-orientation="vertical"
          className="glass absolute top-4 right-4 z-10 flex flex-col gap-1 rounded-[2px] border border-line p-1"
          onKeyDown={(e) => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
            const btns = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button'))
            const i = btns.indexOf(document.activeElement as HTMLButtonElement)
            btns[(i + (e.key === 'ArrowDown' ? 1 : btns.length - 1)) % btns.length]?.focus()
            e.preventDefault()
          }}
        >
          <IconButton icon="zoomIn" label={`${t('viewer.zoomIn')} (+)`} text={t('viewer.zoomIn')} onClick={() => zoom.current?.(0.72)} size={44} />
          <IconButton icon="zoomOut" label={`${t('viewer.zoomOut')} (−)`} text={t('viewer.zoomOut')} onClick={() => zoom.current?.(1.38)} size={44} />
          {canFullscreen && (
            <IconButton icon={fullscreen ? 'shrink' : 'expand'} label={`${fullscreen ? t('viewer.exitFullscreen') : t('viewer.fullscreen')} (F)`} text={fullscreen ? t('viewer.exitFullscreen') : t('viewer.fullscreen')} active={fullscreen} aria-pressed={fullscreen} onClick={toggleFullscreen} size={44} />
          )}
          <span aria-hidden="true" className="mx-1 my-0.5 h-px bg-line" />
          <IconButton icon="explode" label={`${explode.target > 0.5 ? t('viewer.assemble') : t('viewer.explode')} (E)`} text={explode.target > 0.5 ? t('viewer.assemble') : t('viewer.explode')} active={explode.target > 0.5} aria-pressed={explode.target > 0.5} onClick={() => explode.setTarget(explode.target > 0.5 ? 0 : 1)} size={44} />
          <IconButton icon="target" label={`${t('viewer.hotspots')} (H)`} text={t('viewer.hotspots')} active={hotspots} aria-pressed={hotspots} onClick={() => setHotspots((v) => !v)} size={44} />
          <IconButton icon="ruler" label={`${t('viewer.measure')} (M)`} text={t('viewer.measure')} active={measure} aria-pressed={measure} onClick={() => setMeasure((v) => !v)} size={44} />
          <IconButton icon="palette" label={t('viewer.material')} active={popover === 'material'} text={t('viewer.material')} aria-expanded={popover === 'material'} onClick={() => setPopover((p) => (p === 'material' ? null : 'material'))} size={44} />
          <IconButton icon="download" label={`${t('viewer.drawing')} (D)`} text={t('viewer.drawing')} active={popover === 'drawing'} aria-expanded={popover === 'drawing'} onClick={() => setPopover((p) => (p === 'drawing' ? null : 'drawing'))} size={44} />
          <IconButton icon="rotate" label={t('viewer.autorotate')} active={rotate} text={t('viewer.autorotate')} aria-pressed={rotate} onClick={() => setRotate((v) => !v)} size={44} />
          <IconButton icon="reset" label={`${t('viewer.reset')} (R)`} text={t('viewer.reset')} onClick={reset} size={44} />
        </div>

        <AnimatePresence>
          {popover && (
            <motion.div
              key={popover}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.3 }}
              className="glass absolute top-4 right-[60px] z-10 w-[min(320px,calc(100%-80px))] rounded-[2px] border border-line p-4"
            >
              <p className="t-label mb-3 text-[13px] text-muted">{popover === 'material' ? t('viewer.material') : t('viewer.drawing')}</p>
              {popover === 'material' ? (
                <MaterialSwitcher
                  finish={finish}
                  ral={ral}
                  onChange={(f, r) => {
                    setFinish(f)
                    setRal(r)
                  }}
                />
              ) : (
                <div className="flex flex-col gap-2">
                  <button type="button" onClick={() => void drawing.svg()} className="t-label flex items-center justify-between rounded-[2px] border border-line px-3 py-2.5 text-[13px] text-text hover:border-amber hover:text-amber">
                    {t('viewer.downloadSvg')} <Icon name="download" size={15} />
                  </button>
                  <button type="button" onClick={() => void drawing.png()} className="t-label flex items-center justify-between rounded-[2px] border border-line px-3 py-2.5 text-[13px] text-text hover:border-amber hover:text-amber">
                    {t('viewer.downloadPng')} <Icon name="download" size={15} />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Qism paneli */}
        <AnimatePresence>
          {selected && partKey && (
            <motion.aside
              key={selected}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="glass absolute bottom-20 left-4 z-10 w-[min(360px,calc(100%-32px))] rounded-[2px] border border-amber/30 p-5"
              aria-live="polite"
              aria-label={t('viewer.partOpen', { name: t(`parts.${partKey}.label`) })}
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="t-label text-[13px] text-amber">{selectedKey?.toUpperCase()}</p>
                  <h3 className="font-display mt-1 text-2xl leading-none font-semibold uppercase">{t(`parts.${partKey}.label`)}</h3>
                </div>
                <IconButton icon="close" label={t('common.close')} onClick={() => setSelected(null)} size={32} />
              </div>
              <dl className="grid gap-2.5 text-[15px]">
                <div>
                  <dt className="t-label text-[13px] text-muted">{t('viewer.partFunction')}</dt>
                  <dd className="mt-0.5 text-text">{t(`parts.${partKey}.fn`)}</dd>
                </div>
                <div>
                  <dt className="t-label text-[13px] text-muted">{t('viewer.partMaterial')}</dt>
                  <dd className="mt-0.5 text-text">{t(`parts.${partKey}.material`)}</dd>
                </div>
                <div>
                  <dt className="t-label text-[13px] text-muted">{t('viewer.partCoating')}</dt>
                  <dd className="mt-0.5 text-text">{t(`parts.${partKey}.coating`)}</dd>
                </div>
                <p className="mt-1 border-t border-line pt-3 text-[15px] leading-relaxed text-muted">{t(`parts.${partKey}.text`)}</p>
              </dl>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* pastki panel: ajratish */}
        <div className="glass absolute right-4 bottom-4 left-4 z-10 flex items-center gap-4 rounded-[2px] border border-line px-3 py-2">
          <ExplodeControl value={explode.target} onChange={explode.setTarget} className="flex-1" />
        </div>

        <AnimatePresence>
          {hint && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-[rgb(var(--bg-rgb)/0.45)]">
              <span className="t-label rounded-[2px] border border-line bg-surface px-4 py-3 text-[13px] text-text">{t('viewer.twoFinger')}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="t-label mt-3 hidden text-[13px] text-subtle lg:block">{t('viewer.keyboard')}</p>
      <details className="group mt-2">
        <summary className="t-label inline-flex cursor-pointer items-center gap-2 py-2 text-[13px] text-muted hover:text-text">
          <Icon name="table" size={15} /> {t('viewer.a11yTable')}
        </summary>
        <SpecTable product={product} compact caption={t('viewer.a11yTable')} className="mt-2" />
      </details>
    </div>
  )
}

/** Qism id → i18n kaliti (parts.<key>) */
function partKeyOf(product: Product, id: string) {
  const map: Record<string, string> = {
    foundation: 'foundation',
    lower: 'lowerSection',
    middle: 'middleSection',
    upper: 'upperSection',
    peak: 'groundWire',
    traverse: 'traverse',
    'traverse-l': 'traverse',
    'traverse-r': 'traverse',
    insulators: 'insulators',
    'insulators-l': 'insulators',
    'insulators-r': 'insulators',
    guys: 'guys',
    rigel: 'rigel',
    beam: 'rigel',
    'flange-top': 'flangeTop',
    'flange-bottom': 'flangeBottom',
    web: 'web',
    'end-l': 'endPlates',
    'end-r': 'endPlates',
    stiffeners: 'stiffeners',
    'base-plate': 'basePlate',
    'anchor-bolts': 'anchorBolts',
    shaft: 'shaft',
    ribs: 'ribs',
    bracket: 'bracket',
    'cap-plate': 'capPlate',
    'top-chord': 'topChord',
    'bottom-chord': 'bottomChord',
    lattice: 'lattice',
    main: product.generatorParams.kind === 'pedestrianBridge' && product.generatorParams.style === 'arch' ? 'arches' : 'lattice',
    supports: 'supports',
    columns: 'column',
    frame: 'frame',
    landing: 'frame',
    grating: 'grating',
    railing: 'railing',
    bracing: 'bracing',
    stairs: 'stairs',
    arches: 'arches',
    purlins: 'purlins',
    gridshell: 'gridshell',
    piers: 'piers',
    deck: 'deck',
    'cross-beams': 'crossBeams',
    hangers: 'hangers',
    luminaire: 'luminaire',
    crown: 'crown',
    signals: 'signals',
    top: 'topFitting',
  }
  if (map[id]) return map[id]
  if (id.startsWith('column')) return 'column'
  if (id.startsWith('section')) return 'mastSection'
  return null
}
