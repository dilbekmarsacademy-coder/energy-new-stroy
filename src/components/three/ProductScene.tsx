import { Suspense, lazy, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Grid, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import clsx from 'clsx'
import { useCanvasBudget } from '@/store/useCanvasBudget'
import { useDeviceTier } from '@/hooks/useMedia'
import { useUI } from '@/store/useUI'

/** Mavzuga mos sahna ranglari */
const PALETTE = {
  dark: { bg: '#070b13', fog: '#05080f', ground: '#05080f', ambient: 0.25, rim: 2.6, cell: '#18243a', section: '#1d3d6b', shadow: 0.55 },
  light: { bg: '#e6ecf3', fog: '#e4eaf1', ground: '#aeb9c7', ambient: 0.55, rim: 1.2, cell: '#c9d3df', section: '#8fa9cc', shadow: 0.32 },
} as const

const Effects = lazy(() => import('./Effects'))

export type ViewerMode = 'hero' | 'card' | 'detail'

let webglOk: boolean | null = null
export function hasWebGL() {
  if (webglOk != null) return webglOk
  try {
    const c = document.createElement('canvas')
    webglOk = !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    webglOk = false
  }
  return webglOk
}

interface Props {
  mode: ViewerMode
  /** model o'lchami (m) — pol to'ri va soya masshtabi uchun */
  size: number
  children: ReactNode
  fallback: ReactNode
  className?: string
  priority?: number
  bloom?: boolean
  label: string
  /** DOM qatlamlari (hotspot paneli va h.k.) */
  overlay?: ReactNode
  /** Lazy-mount uchun oldindan yuklash masofasi */
  rootMargin?: string
  grid?: boolean
  shadows?: boolean
  onPointerDown?: () => void
}

/**
 * Canvas obertkasi: viewport'ga yaqinlashganda mount (IntersectionObserver), uzoqlashganda unmount,
 * bir vaqtda 2 tadan ortiq Canvas uzluksiz render qilmaydi (useCanvasBudget), mobil uchun past dpr/LOD.
 */
export function ProductScene({
  mode,
  size,
  children,
  fallback,
  className,
  priority = 0,
  bloom = false,
  label,
  overlay,
  rootMargin = '300px',
  grid = true,
  shadows = true,
  onPointerDown,
}: Props) {
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [ready, setReady] = useState(false)
  const active = useCanvasBudget((s) => s.active.includes(id))
  const report = useCanvasBudget((s) => s.report)
  const leave = useCanvasBudget((s) => s.leave)
  const tier = useDeviceTier()
  const pal = PALETTE[useUI((st) => st.theme)]
  const webgl = typeof window !== 'undefined' && hasWebGL()

  useEffect(() => {
    const el = wrap.current
    if (!el || !webgl) return
    const near = new IntersectionObserver(([e]) => setMounted(e.isIntersecting), { rootMargin })
    const vis = new IntersectionObserver(([e]) => report(id, e.isIntersecting ? e.intersectionRatio || 0.01 : 0, priority), {
      threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
    })
    near.observe(el)
    vis.observe(el)
    return () => {
      near.disconnect()
      vis.disconnect()
      leave(id)
    }
  }, [id, priority, report, leave, rootMargin, webgl])

  useEffect(() => {
    if (!mounted) setReady(false)
  }, [mounted])

  const cell = niceStep(size / 14)
  const useBloom = bloom && !tier.low

  return (
    <div
      ref={wrap}
      className={clsx('relative h-full w-full', className)}
      data-cursor={mode === 'card' ? undefined : 'drag'}
      role="img"
      aria-label={label}
      onPointerDown={onPointerDown}
    >
      <div className={clsx('absolute inset-0 transition-opacity duration-700', ready ? 'opacity-0' : 'opacity-100')} aria-hidden="true">
        {fallback}
      </div>
      {webgl && mounted && (
        <Canvas
          className="!absolute inset-0"
          style={{ touchAction: mode === 'card' ? 'auto' : 'pan-y' }}
          dpr={tier.low ? [1, 1.5] : [1, 2]}
          frameloop={active ? 'always' : 'demand'}
          gl={{ antialias: true, alpha: !useBloom, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
          camera={{ fov: mode === 'card' ? 30 : 32, near: 0.05, far: 2000, position: [10, 10, 30] }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.05
            setTimeout(() => setReady(true), 60)
          }}
        >
          {useBloom && <color attach="background" args={[pal.bg]} />}
          <fog attach="fog" args={[pal.fog, size * 2.4, size * 6]} />
          <ambientLight intensity={pal.ambient} />
          <hemisphereLight args={['#bcd0ee', pal.ground, 0.45]} />
          <directionalLight position={[size * 0.8, size * 1.2, size]} intensity={2.1} color="#fff6ea" />
          <directionalLight position={[-size, size * 0.6, -size * 0.8]} intensity={pal.rim} color="#2f8cff" />
          <Environment resolution={tier.low ? 64 : 256} frames={1}>
            <Lightformer form="rect" intensity={2.2} position={[0, 6, 2]} scale={[12, 4, 1]} rotation-x={Math.PI / 2} />
            <Lightformer form="rect" intensity={1.4} position={[6, 2, 4]} scale={[3, 8, 1]} rotation-y={-Math.PI / 3} />
            <Lightformer form="rect" intensity={1.1} position={[-6, 2, 2]} scale={[3, 8, 1]} rotation-y={Math.PI / 3} />
            <Lightformer form="rect" color="#2f8cff" intensity={2.4} position={[-3, 1, -6]} scale={[10, 3, 1]} />
            <Lightformer form="ring" color="#ffffff" intensity={0.8} position={[0, -2, 6]} scale={3} />
          </Environment>
          {grid && (
            <Grid
              position={[0, -0.002, 0]}
              args={[size * 4, size * 4]}
              cellSize={cell}
              cellThickness={0.6}
              cellColor={pal.cell}
              sectionSize={cell * 5}
              sectionThickness={1}
              sectionColor={pal.section}
              fadeDistance={size * 3.2}
              fadeStrength={1.6}
              infiniteGrid
              followCamera={false}
            />
          )}
          {shadows && (
            <ContactShadows
              position={[0, 0.001, 0]}
              scale={size * 1.6}
              far={size * 0.6}
              blur={2.6}
              opacity={pal.shadow}
              resolution={tier.low ? 256 : 512}
              frames={mode === 'detail' ? Infinity : 1}
              color="#000000"
            />
          )}
          {children}
          {useBloom && (
            <Suspense fallback={null}>
              <Effects />
            </Suspense>
          )}
        </Canvas>
      )}
      {overlay}
    </div>
  )
}

export function niceStep(x: number) {
  const p = Math.pow(10, Math.floor(Math.log10(Math.max(x, 1e-3))))
  const n = x / p
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p
}
