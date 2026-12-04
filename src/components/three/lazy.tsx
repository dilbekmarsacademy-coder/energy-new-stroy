import { lazy, Suspense, type ComponentProps } from 'react'
import type { ModelViewer } from './ModelViewer'
import type { ProductViewer } from './ProductViewer'
import type { BlueprintSketch } from './BlueprintSketch'

/**
 * 3D va chizma komponentlarining lazy o'ramlari.
 * three.js (~220 KB gzip) sahifa matni chiqishini to'smasligi uchun bu modullar alohida yuklanadi:
 * sahifa sarlavhasi va matni darhol ko'rinadi, 3D esa tayyor bo'lgach paydo bo'ladi.
 */
const MV = lazy(() => import('./ModelViewer').then((m) => ({ default: m.ModelViewer })))
const PV = lazy(() => import('./ProductViewer').then((m) => ({ default: m.ProductViewer })))
const BS = lazy(() => import('./BlueprintSketch').then((m) => ({ default: m.BlueprintSketch })))

const shimmer = 'absolute inset-0 animate-pulse bg-[radial-gradient(ellipse_at_50%_45%,rgba(47,140,255,0.06),transparent_70%)]'

export function LazyModelViewer(props: ComponentProps<typeof ModelViewer>) {
  return (
    <Suspense fallback={<div className={shimmer} aria-hidden="true" />}>
      <MV {...props} />
    </Suspense>
  )
}

export function LazyProductViewer(props: ComponentProps<typeof ProductViewer>) {
  return (
    <Suspense fallback={<div className={`relative rounded-[4px] border border-line bg-surface ${props.className ?? ''}`} aria-hidden="true"><div className={shimmer} /></div>}>
      <PV {...props} />
    </Suspense>
  )
}

export function LazyBlueprintSketch(props: ComponentProps<typeof BlueprintSketch>) {
  return (
    <Suspense fallback={<div className="h-full w-full" aria-hidden="true" />}>
      <BS {...props} />
    </Suspense>
  )
}
