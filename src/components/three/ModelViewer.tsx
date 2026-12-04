import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { gsap } from 'gsap'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { GeneratorParams, Lod, Product } from '@/data/types'
import { cachedSpec, generateSpec } from '@/lib/three/generators'
import { buildModel, type BuiltModel, type ModelSpec } from '@/lib/three/builder'
import { applyFinish, createMaterialSet, finishTarget, setSpangle, type Finish } from '@/lib/three/materials'
import { useDeviceTier } from '@/hooks/useMedia'
import { ProductScene, type ViewerMode } from './ProductScene'
import { BlueprintSketch } from './BlueprintSketch'
import { HotspotMarkers } from './Hotspots'
import { MeasureOverlay } from './MeasureOverlay'

export type ExplodeRef = MutableRefObject<{ v: number }>

export interface ModelViewerProps {
  product?: Product
  params?: GeneratorParams
  mode?: ViewerMode
  autoRotate?: boolean
  /** Tashqaridan boshqariladigan ajratish qiymati (0..1) — GSAP/ScrollTrigger tomonidan yoziladi */
  explode?: ExplodeRef
  /** Qismlar ketma-ket (seksiya-seksiya) ajraladi */
  staggered?: boolean
  finish?: Finish
  ral?: string
  showHotspots?: boolean
  showMeasure?: boolean
  selectedPart?: string | null
  onSelectPart?: (id: string | null) => void
  partLabel?: (key: string, suffix?: string) => string
  dimLabel?: (key: string, value: number) => string
  /** qiymat o'zgarsa kamera boshlang'ich holatga qaytadi */
  resetKey?: number
  /** card rejimida hover holati */
  hovered?: boolean
  className?: string
  priority?: number
  label: string
  bloom?: boolean
  /** Kadrdagi gorizontal siljish (hero kompozitsiyasi uchun), model o'lchamiga nisbatan */
  frameOffset?: number
  overlay?: React.ReactNode
  onStats?: (s: { calls: number; triangles: number; instances: number }) => void
  /** true — parametrlar tez-tez o'zgaradi (morf), spetsifikatsiya keshlanmaydi */
  live?: boolean
  /** kadrlash uchun qat'iy o'lcham (morfda kamera sakramasligi uchun) */
  frameSize?: [number, number, number]
  rootMargin?: string
  /** Tashqaridan kattalashtirish: zoomRef.current(0.7) — yaqinlashtirish, (1.4) — uzoqlashtirish */
  zoomRef?: MutableRefObject<((factor: number) => void) | null>
}

/** Mahsulot yoki generator parametrlari bo'yicha protsedural 3D model ko'rsatkichi */
export function ModelViewer(props: ModelViewerProps) {
  const params = props.params ?? props.product!.generatorParams
  const spec = useMemo(() => (props.live ? generateSpec(params) : cachedSpec(params)), [params, props.live])
  const size = useMemo(() => {
    const s = props.frameSize ? new THREE.Vector3(...props.frameSize) : spec.bounds.getSize(new THREE.Vector3())
    return Math.max(s.x, s.y, s.z)
  }, [spec, props.frameSize])
  const mode = props.mode ?? 'detail'
  const hasLed = useMemo(() => spec.parts.some((p) => p.items.some((i) => i.kind === 'led' || i.kind.startsWith('signal'))), [spec])
  return (
    <ProductScene
      mode={mode}
      size={size}
      className={props.className}
      priority={props.priority}
      bloom={(props.bloom ?? mode === 'detail') && hasLed}
      label={props.label}
      overlay={props.overlay}
      rootMargin={props.rootMargin}
      grid={mode !== 'card'}
      fallback={
        <div className="bg-blueprint absolute inset-0 p-[8%]">
          <BlueprintSketch params={params} />
        </div>
      }
    >
      <SceneContent {...props} spec={spec} size={size} mode={mode} />
    </ProductScene>
  )
}

function SceneContent({
  spec,
  size,
  mode,
  autoRotate = true,
  explode,
  staggered,
  finish = 'galvanized',
  ral,
  showHotspots = false,
  showMeasure = false,
  selectedPart,
  onSelectPart,
  partLabel,
  dimLabel,
  resetKey = 0,
  hovered,
  frameOffset = 0,
  onStats,
  frameSize,
  zoomRef,
}: ModelViewerProps & { spec: ModelSpec; size: number; mode: ViewerMode }) {
  const tier = useDeviceTier()
  const lod: Lod = tier.lod
  const mats = useMemo(() => createMaterialSet(), [])
  useEffect(() => () => mats.dispose(), [mats])
  const built: BuiltModel = useMemo(() => buildModel(spec, mats, lod), [spec, mats, lod])
  useEffect(() => () => built.dispose(), [built])

  const internalExplode = useRef({ v: 0 })
  const ex = explode ?? internalExplode
  const progress = useRef<number[]>([])
  const root = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const controls = useRef<OrbitControlsImpl>(null)
  const { camera, size: view, gl } = useThree()
  const userIdle = useRef(true)
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const rotate = autoRotate && !tier.reduced

  // modelni markazlash (x,z) — pol va soya markazda bo'lsin
  const center = useMemo(() => spec.bounds.getCenter(new THREE.Vector3()), [spec])
  const bsize = useMemo(() => (frameSize ? new THREE.Vector3(...frameSize) : spec.bounds.getSize(new THREE.Vector3())), [spec, frameSize])

  // kamera kadrlash
  const fit = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera
    const vFov = THREE.MathUtils.degToRad(cam.fov)
    const aspect = view.width / Math.max(1, view.height)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect)
    const horiz = Math.max(bsize.x, bsize.z) * (mode === 'hero' ? 1.0 : 0.92)
    const pad = mode === 'card' ? 1.12 : mode === 'hero' ? 1.08 : 1.18
    const dist = Math.max(bsize.y / 2 / Math.tan(vFov / 2), horiz / 2 / Math.tan(hFov / 2)) * pad + Math.min(bsize.x, bsize.z) * 0.5
    const target = new THREE.Vector3(-size * frameOffset, bsize.y * (mode === 'hero' ? 0.5 : 0.46), 0)
    const az = mode === 'card' ? 0.75 : 0.62
    const el = mode === 'hero' ? 0.06 : 0.14
    const pos = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(target)
    return { target, pos, dist }
  }, [camera, view.width, view.height, bsize, size, mode, frameOffset])

  useEffect(() => {
    camera.position.copy(fit.pos)
    camera.lookAt(fit.target)
    camera.far = fit.dist * 8
    camera.near = Math.max(0.02, fit.dist / 500)
    camera.updateProjectionMatrix()
    if (controls.current) {
      controls.current.target.copy(fit.target)
      controls.current.update()
    }
  }, [fit, camera, resetKey])
  useEffect(() => {
    if (spin.current) spin.current.rotation.set(0, 0, 0)
  }, [resetKey])

  // Kattalashtirish: kamerani nishon tomon silliq yaqinlashtirish/uzoqlashtirish (OrbitControls chegaralarida)
  useEffect(() => {
    if (!zoomRef) return
    let tw: gsap.core.Tween | null = null
    zoomRef.current = (factor: number) => {
      const c = controls.current
      if (!c) return
      const off = camera.position.clone().sub(c.target)
      const d = THREE.MathUtils.clamp(off.length() * factor, c.minDistance, c.maxDistance)
      const to = c.target.clone().add(off.setLength(d))
      tw?.kill()
      tw = gsap.to(camera.position, { x: to.x, y: to.y, z: to.z, duration: 0.55, ease: 'power3.out', onUpdate: () => c.update() })
    }
    return () => {
      tw?.kill()
      zoomRef.current = null
    }
  }, [zoomRef, camera])

  // Material qoplamasini silliq almashtirish (geometriya o'zgarmaydi)
  const lastFinish = useRef(finishTarget('galvanized'))
  useEffect(() => {
    const to = finishTarget(finish, ral)
    const from = { ...lastFinish.current }
    const st = { t: 0 }
    setSpangle(mats.steel, finish === 'galvanized')
    const tw = gsap.to(st, {
      t: 1,
      duration: tier.reduced ? 0 : 0.8,
      ease: 'power2.out',
      onUpdate: () => applyFinish(mats.steel, from, to, st.t),
    })
    lastFinish.current = to
    return () => {
      tw.kill()
    }
  }, [finish, ral, mats, tier.reduced])

  // Card hover: qisman ajralish
  useEffect(() => {
    if (mode !== 'card' || explode) return
    const tw = gsap.to(internalExplode.current, { v: hovered ? 0.32 : 0, duration: 1.1, ease: 'power3.out' })
    return () => {
      tw.kill()
    }
  }, [hovered, mode, explode])

  // Statistika (renderer.info) — dev sahifasi uchun.
  // Post-processing (bloom) bir kadrda bir nechta render chaqiradi, shuning uchun autoReset o'chiriladi
  // va hisoblagich har kadr boshida qo'lda yig'ilib, nolga tushiriladi (to'liq kadr = sahna + effekt passlari).
  const lastFrame = useRef({ calls: 0, triangles: 0 })
  useEffect(() => {
    if (!onStats) return
    gl.info.autoReset = false
    return () => {
      gl.info.autoReset = true
    }
  }, [gl, onStats])
  useFrame(() => {
    if (!onStats) return
    lastFrame.current = { calls: gl.info.render.calls, triangles: gl.info.render.triangles }
    gl.info.reset()
  }, -1)
  useEffect(() => {
    if (!onStats) return
    const id = setInterval(() => onStats({ ...lastFrame.current, instances: built.stats.instances }), 1000)
    return () => clearInterval(id)
  }, [onStats, built])

  const n = built.parts.length
  useFrame((state, dt) => {
    const e = THREE.MathUtils.clamp(ex.current.v, 0, 1)
    // seksiya-seksiya ajralish (stagger)
    for (let i = 0; i < n; i++) {
      const p = built.parts[i]
      let t = e
      if (staggered) {
        const d = 0.45 / Math.max(1, n - 1)
        t = THREE.MathUtils.clamp((e - i * d) / (1 - 0.45), 0, 1)
        t = t * t * (3 - 2 * t)
      }
      progress.current[i] = t
      p.object.position.set(p.explode.x * t, p.explode.y * t, p.explode.z * t)
    }
    // ajralganda kamera kengayadi
    const cam = camera as THREE.PerspectiveCamera
    const z = 1 / (1 + 0.32 * e)
    if (Math.abs(cam.zoom - z) > 1e-4) {
      cam.zoom = z
      cam.updateProjectionMatrix()
    }
    if (spin.current) {
      if (mode === 'card') {
        if (hovered && rotate) spin.current.rotation.y += dt * 0.35
      } else if (mode === 'hero') {
        if (rotate) spin.current.rotation.y += dt * 0.06
        // kursor parallaksi
        const px = state.pointer.x * 0.12
        const py = state.pointer.y * 0.05
        spin.current.rotation.x = THREE.MathUtils.lerp(spin.current.rotation.x, -py, 0.04)
        root.current!.position.x = THREE.MathUtils.lerp(root.current!.position.x, -center.x + px * size * 0.08, 0.04)
      } else if (!tier.touch) {
        const px = state.pointer.x * 0.04
        spin.current.rotation.z = THREE.MathUtils.lerp(spin.current.rotation.z, -px * 0.2, 0.03)
      }
    }
  })

  const interactive = mode === 'detail'

  return (
    <>
      <group ref={spin}>
        <group ref={root} position={[-center.x, 0, -center.z]}>
          <primitive object={built.group} dispose={null} />
          {showHotspots && (
            <HotspotMarkers
              parts={built.parts}
              progress={progress}
              selected={selectedPart ?? null}
              onSelect={(id) => onSelectPart?.(id)}
              label={partLabel ?? ((k) => k)}
            />
          )}
          <MeasureOverlay show={showMeasure} dims={built.dims} bounds={spec.bounds} size={size} label={dimLabel ?? ((k, v) => `${k} = ${v}`)} />
        </group>
      </group>
      {interactive && (
        <OrbitControls
          ref={controls}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enablePan={!tier.touch}
          screenSpacePanning
          panSpeed={0.7}
          minDistance={fit.dist * 0.18}
          maxDistance={fit.dist * 2.2}
          minPolarAngle={0.15}
          maxPolarAngle={Math.PI / 2 - 0.04}
          autoRotate={rotate}
          autoRotateSpeed={0.55}
          touches={{ ONE: -1 as unknown as THREE.TOUCH, TWO: THREE.TOUCH.DOLLY_ROTATE }}
          onStart={() => {
            userIdle.current = false
            clearTimeout(idleTimer.current)
            if (controls.current) controls.current.autoRotate = false
          }}
          onEnd={() => {
            clearTimeout(idleTimer.current)
            idleTimer.current = setTimeout(() => {
              userIdle.current = true
              if (controls.current) controls.current.autoRotate = rotate
            }, 3000)
          }}
        />
      )}
      {interactive && <TouchActionFix />}
    </>
  )
}

/** OrbitControls touch-action'ni 'none' qiladi — sahifa scrolli ishlashi uchun 'pan-y' ga qaytaramiz */
function TouchActionFix() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const t = setTimeout(() => (gl.domElement.style.touchAction = 'pan-y'), 0)
    return () => clearTimeout(t)
  }, [gl])
  return null
}
