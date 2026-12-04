import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import type { DimLine } from '@/lib/three/builder'

const AMBER = '#ffb224'

/** H, h, L o'lcham chiziqlari: chizma uslubida, strelkali, animatsiya bilan chiziladi */
export function MeasureOverlay({
  show,
  dims,
  bounds,
  size,
  label,
}: {
  show: boolean
  dims: DimLine[]
  bounds: THREE.Box3
  size: number
  label: (key: string, value: number) => string
}) {
  const t = useRef(0)
  const group = useRef<THREE.Group>(null)
  const off = size * 0.035
  const frontZ = bounds.max.z + off * 2
  const mat = useMemo(() => new THREE.LineBasicMaterial({ color: AMBER, transparent: true, opacity: 0.95, depthTest: false }), [])
  const extMat = useMemo(() => new THREE.LineDashedMaterial({ color: AMBER, transparent: true, opacity: 0.45, dashSize: size * 0.012, gapSize: size * 0.008, depthTest: false }), [size])
  const coneGeo = useMemo(() => new THREE.ConeGeometry(size * 0.007, size * 0.024, 10), [size])
  const coneMat = useMemo(() => new THREE.MeshBasicMaterial({ color: AMBER, depthTest: false, transparent: true }), [])

  const lines = useMemo(
    () =>
      dims.map((d) => {
        const ground = d.side.y < 0
        const shift = ground ? new THREE.Vector3(0, 0.02, frontZ) : d.side.clone().multiplyScalar(off)
        const a = d.a.clone().add(shift)
        const b = d.b.clone().add(shift)
        if (ground) {
          a.z = frontZ
          b.z = frontZ
        }
        const geo = new THREE.BufferGeometry().setFromPoints([a, b])
        const ext = new THREE.BufferGeometry().setFromPoints([d.a.clone().setZ(ground ? d.a.z : 0), a, d.b.clone().setZ(ground ? d.b.z : 0), b])
        const lineObj = new THREE.Line(geo, mat)
        lineObj.renderOrder = 10
        const extObj = new THREE.LineSegments(ext, extMat)
        extObj.computeLineDistances()
        extObj.renderOrder = 10
        const dir = b.clone().sub(a).normalize()
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
        const qr = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate())
        return { d, a, b, lineObj, extObj, q, qr, mid: a.clone().lerp(b, 0.5) }
      }),
    [dims, off, frontZ, mat, extMat],
  )

  const cones = useRef<(THREE.Mesh | null)[]>([])
  const labels = useRef<(HTMLDivElement | null)[]>([])

  useFrame((_, dt) => {
    const target = show ? 1 : 0
    t.current = THREE.MathUtils.damp(t.current, target, 4, dt)
    const k = t.current
    if (group.current) group.current.visible = k > 0.005
    lines.forEach((l, i) => {
      const local = THREE.MathUtils.clamp(k * 1.25 - i * 0.12, 0, 1)
      const pos = l.lineObj.geometry.attributes.position as THREE.BufferAttribute
      const p = l.a.clone().lerp(l.b, local)
      pos.setXYZ(1, p.x, p.y, p.z)
      pos.needsUpdate = true
      ;(l.extObj.material as THREE.Material).opacity = 0.45 * local
      const c0 = cones.current[i * 2]
      const c1 = cones.current[i * 2 + 1]
      if (c0) c0.scale.setScalar(local > 0.9 ? 1 : 0.001)
      if (c1) c1.scale.setScalar(local > 0.9 ? 1 : 0.001)
      const el = labels.current[i]
      if (el) el.style.opacity = String(Math.max(0, local * 1.4 - 0.4))
    })
  })

  return (
    <group ref={group} visible={false}>
      {lines.map((l, i) => (
        <group key={i}>
          <primitive object={l.lineObj} />
          <primitive object={l.extObj} />
          <mesh
            ref={(m) => {
              cones.current[i * 2] = m
            }}
            geometry={coneGeo}
            material={coneMat}
            position={l.a.clone().add(l.b.clone().sub(l.a).normalize().multiplyScalar(size * 0.012))}
            quaternion={l.qr}
            renderOrder={11}
          />
          <mesh
            ref={(m) => {
              cones.current[i * 2 + 1] = m
            }}
            geometry={coneGeo}
            material={coneMat}
            position={l.b.clone().add(l.a.clone().sub(l.b).normalize().multiplyScalar(size * 0.012))}
            quaternion={l.q}
            renderOrder={11}
          />
          <Html position={l.mid} center zIndexRange={[25, 0]} style={{ pointerEvents: 'none' }}>
            <div
              ref={(el) => {
                labels.current[i] = el
              }}
              className="t-mono rounded-[2px] border border-amber/40 bg-[rgb(var(--bg-rgb)/0.85)] px-2 py-0.5 text-[11px] whitespace-nowrap text-amber"
              style={{ opacity: 0 }}
            >
              {label(l.d.key, l.d.value)}
            </div>
          </Html>
        </group>
      ))}
    </group>
  )
}
