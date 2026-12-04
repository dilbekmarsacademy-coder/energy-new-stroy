import { memo, useMemo } from 'react'
import clsx from 'clsx'
import type { GeneratorParams } from '@/data/types'
import { cachedSpec } from '@/lib/three/generators'
import { specPaths } from '@/lib/three/drawing'

/** Modelning blueprint uslubidagi 2D eskizi (SVG). 3D yuklanguncha, WebGL yo'q bo'lsa va kartalarda ishlatiladi. */
export const BlueprintSketch = memo(function BlueprintSketch({
  params,
  className,
  stroke = 'rgb(var(--muted-rgb) / 0.75)',
  accent = 'var(--c-accent)',
  padding = 0.08,
  ground = true,
  title,
}: {
  params: GeneratorParams
  className?: string
  stroke?: string
  accent?: string
  padding?: number
  ground?: boolean
  title?: string
}) {
  const { thin, bold, vb } = useMemo(() => {
    const spec = cachedSpec(params)
    const { thin, bold, bounds } = specPaths(spec)
    const w = bounds.maxX - bounds.minX
    const h = bounds.maxY - bounds.minY
    const pad = Math.max(w, h) * padding
    return { thin, bold, vb: [bounds.minX - pad, -bounds.maxY - pad, w + pad * 2, h + pad * 2] as const }
  }, [params, padding])
  return (
    <svg
      viewBox={vb.join(' ')}
      preserveAspectRatio="xMidYMax meet"
      className={clsx('h-full w-full', className)}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {ground && <line x1={vb[0]} x2={vb[0] + vb[2]} y1={0} y2={0} stroke={accent} strokeWidth={1} vectorEffect="non-scaling-stroke" strokeDasharray="6 3 1 3" opacity={0.6} />}
      <path d={thin} fill="none" stroke={stroke} strokeWidth={0.6} vectorEffect="non-scaling-stroke" strokeLinecap="round" opacity={0.8} />
      <path d={bold} fill="none" stroke={stroke} strokeWidth={1.1} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  )
})
