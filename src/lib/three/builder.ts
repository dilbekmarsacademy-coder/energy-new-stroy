import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Lod } from '@/data/types'
import type { MatKind, MaterialSet } from './materials'

/* ------------------------------------------------------------------------------------------------
 * Protsedural model "spetsifikatsiyasi" (ModelSpec) — sof ma'lumot: primitivlar matritsalari,
 * 2D chizma segmentlari, o'lchamlar. Undan:
 *   - buildModel()  → THREE.Group (InstancedMesh + merged geometriyalar)
 *   - drawing.ts    → SVG texnik chizma / blueprint eskiz
 * ---------------------------------------------------------------------------------------------- */

export type Prim = 'angle' | 'bar' | 'tube' | 'block' | 'sphere'
export type V3 = THREE.Vector3
export const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

export interface Seg2 {
  a: [number, number]
  b: [number, number]
  w: number
}

export interface CustomGeo {
  make: (lod: Lod) => THREE.BufferGeometry
  matrix: THREE.Matrix4
  kind: MatKind
}

export type PartKey =
  | 'foundation'
  | 'lowerSection'
  | 'middleSection'
  | 'upperSection'
  | 'groundWire'
  | 'traverse'
  | 'insulators'
  | 'guys'
  | 'rigel'
  | 'column'
  | 'flangeTop'
  | 'flangeBottom'
  | 'web'
  | 'endPlates'
  | 'stiffeners'
  | 'basePlate'
  | 'anchorBolts'
  | 'shaft'
  | 'ribs'
  | 'capPlate'
  | 'topChord'
  | 'bottomChord'
  | 'lattice'
  | 'supports'
  | 'frame'
  | 'grating'
  | 'railing'
  | 'stairs'
  | 'bracing'
  | 'arches'
  | 'purlins'
  | 'gridshell'
  | 'deck'
  | 'piers'
  | 'hangers'
  | 'crossBeams'
  | 'bracket'
  | 'luminaire'
  | 'mastSection'
  | 'crown'
  | 'signals'
  | 'topFitting'

export interface PartSpec {
  id: string
  key: PartKey
  /** qo'shimcha raqamli yorliq (masalan "2-seksiya") */
  suffix?: string
  explode: V3
  items: { prim: Prim; kind: MatKind; m: THREE.Matrix4 }[]
  custom: CustomGeo[]
  segs: Seg2[]
  box: THREE.Box3
  anchor?: V3
}

export interface DimLine {
  key: 'H' | 'h' | 'L' | 'B' | 'D'
  value: number
  a: V3
  b: V3
  /** chiziq yon tomonga suriladigan yo'nalish (chizma uslubi) */
  side: V3
}

export interface ModelSpec {
  parts: PartSpec[]
  dims: DimLine[]
  dimensions: Record<string, number>
  bounds: THREE.Box3
}

const Y = new THREE.Vector3(0, 1, 0)
const tmpQ = new THREE.Quaternion()
const tmpS = new THREE.Vector3()

export class PartBuilder {
  spec: PartSpec
  constructor(id: string, key: PartKey, explode: V3 = v(), suffix?: string) {
    this.spec = { id, key, suffix, explode, items: [], custom: [], segs: [], box: new THREE.Box3() }
  }

  private seg(a: V3, b: V3, w: number) {
    this.spec.segs.push({ a: [a.x, a.y], b: [b.x, b.y], w })
    this.spec.box.expandByPoint(a)
    this.spec.box.expandByPoint(b)
  }

  /** a → b yo'nalishidagi element (profil kesimi sx × sz) */
  member(prim: 'angle' | 'bar' | 'tube', a: V3, b: V3, sx: number, sz = sx, kind: MatKind = 'steel', roll = 0) {
    const d = tmpS.subVectors(b, a)
    const len = d.length()
    if (len < 1e-4) return this
    tmpQ.setFromUnitVectors(Y, d.normalize())
    if (roll) tmpQ.multiply(new THREE.Quaternion().setFromAxisAngle(Y, roll))
    const m = new THREE.Matrix4().compose(a.clone(), tmpQ.clone(), new THREE.Vector3(sx, len, sz))
    this.spec.items.push({ prim, kind, m })
    this.seg(a, b, sx)
    return this
  }
  angle(a: V3, b: V3, size: number, roll = 0) {
    return this.member('angle', a, b, size, size, 'steel', roll)
  }
  bar(a: V3, b: V3, sx: number, sz = sx, kind: MatKind = 'steel') {
    return this.member('bar', a, b, sx, sz, kind)
  }
  tube(a: V3, b: V3, d: number, kind: MatKind = 'steel') {
    return this.member('tube', a, b, d, d, kind)
  }
  /** Ketma-ket nuqtalardan iborat egri quvur */
  polyTube(pts: V3[], d: number, kind: MatKind = 'steel') {
    for (let i = 0; i < pts.length - 1; i++) this.tube(pts[i], pts[i + 1], d, kind)
    return this
  }
  /** markaz + o'lcham bilan blok (ixtiyoriy Y atrofida burilish) */
  block(c: V3, size: V3, kind: MatKind = 'steel', rot?: THREE.Euler) {
    const q = rot ? new THREE.Quaternion().setFromEuler(rot) : new THREE.Quaternion()
    const m = new THREE.Matrix4().compose(c.clone(), q, size.clone())
    this.spec.items.push({ prim: 'block', kind, m })
    // chizma uchun old ko'rinish konturi
    const hx = size.x / 2,
      hy = size.y / 2
    const p = [v(c.x - hx, c.y - hy), v(c.x + hx, c.y - hy), v(c.x + hx, c.y + hy), v(c.x - hx, c.y + hy)]
    if (!rot) for (let i = 0; i < 4; i++) this.seg(p[i], p[(i + 1) % 4], 0.01)
    else {
      const bb = new THREE.Box3().setFromCenterAndSize(c, size)
      this.spec.box.union(bb)
    }
    this.spec.box.expandByPoint(v(c.x, c.y, c.z - size.z / 2))
    this.spec.box.expandByPoint(v(c.x, c.y, c.z + size.z / 2))
    return this
  }
  sphere(c: V3, r: number, kind: MatKind = 'steel') {
    const m = new THREE.Matrix4().compose(c.clone(), new THREE.Quaternion(), v(r * 2, r * 2, r * 2))
    this.spec.items.push({ prim: 'sphere', kind, m })
    const n = 10
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2,
        a1 = ((i + 1) / n) * Math.PI * 2
      this.seg(v(c.x + Math.cos(a0) * r, c.y + Math.sin(a0) * r), v(c.x + Math.cos(a1) * r, c.y + Math.sin(a1) * r), 0.01)
    }
    this.spec.box.expandByPoint(v(c.x, c.y, c.z + r))
    this.spec.box.expandByPoint(v(c.x, c.y, c.z - r))
    return this
  }
  /** Maxsus geometriya (Lathe/Extrude/Tube). `outline` — chizma uchun 2D kontur. */
  geo(make: CustomGeo['make'], matrix = new THREE.Matrix4(), kind: MatKind = 'steel', outline: V3[][] = [], box?: THREE.Box3) {
    this.spec.custom.push({ make, matrix, kind })
    for (const line of outline) for (let i = 0; i < line.length - 1; i++) this.seg(line[i], line[i + 1], 0.01)
    if (box) this.spec.box.union(box)
    return this
  }
  anchor(p: V3) {
    this.spec.anchor = p
    return this
  }
  done() {
    if (!this.spec.anchor) this.spec.anchor = this.spec.box.getCenter(new THREE.Vector3())
    return this.spec
  }
}

export function finalizeSpec(parts: PartSpec[], dims: DimLine[], dimensions: Record<string, number>): ModelSpec {
  const bounds = new THREE.Box3()
  for (const p of parts) bounds.union(p.box)
  return { parts: parts.filter((p) => p.items.length || p.custom.length), dims, dimensions, bounds }
}

/* ------------------------------------------------------------------------------------------------
 * Birlik (unit) geometriyalar — keshlanadi, hech qachon dispose qilinmaydi.
 * ---------------------------------------------------------------------------------------------- */
const unitCache = new Map<string, THREE.BufferGeometry>()

function unitGeo(prim: Prim, lod: Lod): THREE.BufferGeometry {
  const key = prim + lod
  const hit = unitCache.get(key)
  if (hit) return hit
  let g: THREE.BufferGeometry
  switch (prim) {
    case 'angle': {
      // L-profil (teng tokchali burchak) kesimi
      const t = 0.22
      const s = new THREE.Shape()
      s.moveTo(-0.5, -0.5)
      s.lineTo(0.5, -0.5)
      s.lineTo(0.5, -0.5 + t)
      s.lineTo(-0.5 + t, -0.5 + t)
      s.lineTo(-0.5 + t, 0.5)
      s.lineTo(-0.5, 0.5)
      s.closePath()
      g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false })
      g.rotateX(-Math.PI / 2)
      break
    }
    case 'bar':
      g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
      break
    case 'tube':
      g = new THREE.CylinderGeometry(0.5, 0.5, 1, lod === 'high' ? 14 : 7, 1, false).translate(0, 0.5, 0)
      break
    case 'block':
      g = new THREE.BoxGeometry(1, 1, 1)
      break
    case 'sphere':
      g = new THREE.SphereGeometry(0.5, lod === 'high' ? 20 : 10, lod === 'high' ? 14 : 8)
      break
  }
  unitCache.set(key, g)
  return g
}

export interface BuiltPart {
  id: string
  key: PartKey
  suffix?: string
  explode: V3
  anchor: V3
  object: THREE.Group
}

export interface BuiltModel {
  group: THREE.Group
  parts: BuiltPart[]
  dimensions: Record<string, number>
  dims: DimLine[]
  bounds: THREE.Box3
  stats: { drawCalls: number; instances: number }
  dispose: () => void
}

/** ModelSpec → THREE obyektlari. Har qism: (primitiv × material) bo'yicha bitta InstancedMesh + bitta merged Mesh. */
export function buildModel(spec: ModelSpec, mats: MaterialSet, lod: Lod): BuiltModel {
  const group = new THREE.Group()
  const disposables: { dispose: () => void }[] = []
  let drawCalls = 0
  let instances = 0
  const parts: BuiltPart[] = spec.parts.map((p) => {
    const pg = new THREE.Group()
    pg.name = p.id
    // primitivlar → InstancedMesh
    const buckets = new Map<string, THREE.Matrix4[]>()
    for (const it of p.items) {
      const k = it.prim + '|' + it.kind
      const arr = buckets.get(k)
      if (arr) arr.push(it.m)
      else buckets.set(k, [it.m])
    }
    for (const [k, list] of buckets) {
      const [prim, kind] = k.split('|') as [Prim, MatKind]
      const mesh = new THREE.InstancedMesh(unitGeo(prim, lod), mats.byKind[kind], list.length)
      list.forEach((m, i) => mesh.setMatrixAt(i, m))
      mesh.instanceMatrix.needsUpdate = true
      mesh.castShadow = true
      mesh.computeBoundingSphere()
      mesh.frustumCulled = false
      pg.add(mesh)
      disposables.push(mesh)
      drawCalls++
      instances += list.length
    }
    // maxsus geometriyalar → material bo'yicha birlashtirilgan (mergeGeometries)
    const byKind = new Map<MatKind, THREE.BufferGeometry[]>()
    for (const c of p.custom) {
      let g = c.make(lod)
      g = g.index ? g.toNonIndexed() : g
      g.applyMatrix4(c.matrix)
      for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name)
      if (!g.attributes.uv) {
        const count = g.attributes.position.count
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2))
      }
      const arr = byKind.get(c.kind)
      if (arr) arr.push(g)
      else byKind.set(c.kind, [g])
    }
    for (const [kind, geos] of byKind) {
      const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false)
      if (geos.length > 1) geos.forEach((g) => g.dispose())
      if (!merged) continue
      const mesh = new THREE.Mesh(merged, mats.byKind[kind])
      mesh.castShadow = true
      pg.add(mesh)
      disposables.push(merged)
      drawCalls++
    }
    group.add(pg)
    return { id: p.id, key: p.key, suffix: p.suffix, explode: p.explode, anchor: p.anchor ?? v(), object: pg }
  })
  return {
    group,
    parts,
    dimensions: spec.dimensions,
    dims: spec.dims,
    bounds: spec.bounds.clone(),
    stats: { drawCalls, instances },
    dispose: () => disposables.forEach((d) => d.dispose()),
  }
}

/* Kichik yordamchilar */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
