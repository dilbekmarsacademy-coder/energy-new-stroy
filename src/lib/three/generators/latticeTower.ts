import type { GeneratorParams } from '@/data/types'
import { discsFor } from '../insulators'
import { PartBuilder, finalizeSpec, v, lerp, clamp, type DimLine, type ModelSpec, type PartSpec, type V3 } from '../builder'

type TowerParams = Extract<GeneratorParams, { kind: 'latticeTower' }>

/** Kuchlanishga qarab izolyator girlyandasidagi disklar soni (tipik) */

const BASE_Y = 0.35 // beton poydevor ustki sathi

type Brace = 'X' | 'K' | 'Z'

interface ColumnOpts {
  y0: number
  y1: number
  /** markaz X pastda/yuqorida */
  cx0: number
  cx1: number
  cz?: number
  w0: number
  w1: number
  d0?: number
  d1?: number
  brace: Brace
  leg: number
  br: number
  panels?: number
  diaphragm?: boolean
}

/** To'rt burchakli panjarali ustun (seksiya): oyoqlar, 4 yuzada bog'lovchilar, diafragmalar */
function latticeColumn(pb: PartBuilder, o: ColumnOpts) {
  const cz = o.cz ?? 0
  const d0 = o.d0 ?? o.w0
  const d1 = o.d1 ?? o.w1
  const height = o.y1 - o.y0
  const avgW = (o.w0 + o.w1) / 2
  const n = o.panels ?? clamp(Math.round(height / Math.max(avgW * 1.05, 0.45)), 1, 40)
  const corner = (y: number, sx: number, sz: number): V3 => {
    const t = (y - o.y0) / height
    const cx = lerp(o.cx0, o.cx1, t)
    const w = lerp(o.w0, o.w1, t)
    const d = lerp(d0, d1, t)
    return v(cx + (sx * w) / 2, y, cz + (sz * d) / 2)
  }
  // oyoqlar (L-profil), har biri tashqi burchakka qaragan
  const legs: [number, number, number][] = [
    [-1, -1, 0],
    [1, -1, Math.PI / 2],
    [1, 1, Math.PI],
    [-1, 1, -Math.PI / 2],
  ]
  for (const [sx, sz, roll] of legs) pb.angle(corner(o.y0, sx, sz), corner(o.y1, sx, sz), o.leg, roll)

  // yuzalar: [chap-pastki burchak, o'ng-pastki burchak] ishoralari
  const faces: [[number, number], [number, number]][] = [
    [
      [-1, 1],
      [1, 1],
    ],
    [
      [1, -1],
      [-1, -1],
    ],
    [
      [-1, -1],
      [-1, 1],
    ],
    [
      [1, 1],
      [1, -1],
    ],
  ]
  for (let i = 0; i < n; i++) {
    const ya = o.y0 + (height * i) / n
    const yb = o.y0 + (height * (i + 1)) / n
    for (const [[ax, az], [bx, bz]] of faces) {
      const p0 = corner(ya, ax, az)
      const p1 = corner(ya, bx, bz)
      const q0 = corner(yb, ax, az)
      const q1 = corner(yb, bx, bz)
      if (o.brace === 'X') {
        pb.angle(p0, q1, o.br)
        pb.angle(p1, q0, o.br)
        if (i % 3 === 2) pb.angle(q0, q1, o.br * 0.9)
      } else if (o.brace === 'Z') {
        if (i % 2 === 0) pb.angle(p0, q1, o.br)
        else pb.angle(p1, q0, o.br)
        pb.angle(q0, q1, o.br * 0.9)
      } else {
        // K (chevron): ikki diagonal yuqori gorizontalning o'rtasida uchrashadi
        const mid = q0.clone().add(q1).multiplyScalar(0.5)
        pb.angle(p0, mid, o.br)
        pb.angle(p1, mid, o.br)
        pb.angle(q0, q1, o.br * 0.9)
      }
    }
  }
  if (o.diaphragm !== false) {
    for (const y of [o.y0, o.y1]) {
      const c = [corner(y, -1, -1), corner(y, 1, -1), corner(y, 1, 1), corner(y, -1, 1)]
      for (let k = 0; k < 4; k++) pb.angle(c[k], c[(k + 1) % 4], o.br)
      pb.angle(c[0], c[2], o.br * 0.85)
    }
  }
}

/** Poydevor: beton tumba, flanes plita va ankerli boltlar */
function foundation(pb: PartBuilder, pts: [number, number][], leg: number) {
  const ped = clamp(leg * 5, 0.45, 1.4)
  const plate = clamp(leg * 3.4, 0.3, 1.0)
  for (const [x, z] of pts) {
    pb.block(v(x, BASE_Y / 2, z), v(ped, BASE_Y, ped), 'concrete')
    pb.block(v(x, BASE_Y + 0.015, z), v(plate, 0.03, plate), 'steel')
    const o = plate * 0.36
    for (const [bx, bz] of [
      [-o, -o],
      [o, -o],
      [o, o],
      [-o, o],
    ]) {
      pb.tube(v(x + bx, BASE_Y - 0.02, z + bz), v(x + bx, BASE_Y + 0.13, z + bz), 0.032)
      pb.block(v(x + bx, BASE_Y + 0.055, z + bz), v(0.06, 0.035, 0.06))
    }
  }
}

/** Izolyator girlyandasi: ilgak, disklar, sterjen, qisqich va sim bo'lagi */
function insulatorString(pb: PartBuilder, top: V3, dir: V3, discs: number, opts: { conductor?: V3; tension?: boolean } = {}) {
  const pitch = 0.17
  const len = discs * pitch + 0.5
  const end = top.clone().add(dir.clone().multiplyScalar(len))
  pb.tube(top, end, 0.025)
  for (let i = 0; i < discs; i++) {
    const c = top.clone().add(dir.clone().multiplyScalar(0.3 + i * pitch))
    const a = c.clone().add(dir.clone().multiplyScalar(-0.03))
    const b = c.clone().add(dir.clone().multiplyScalar(0.03))
    pb.member('tube', a, b, 0.27, 0.27, 'insulator')
  }
  pb.block(end, v(0.16, 0.1, 0.16), 'dark')
  if (opts.conductor) {
    const c = opts.conductor
    pb.tube(end.clone().sub(c), end.clone().add(c), 0.035, 'cable')
  }
  return end
}

/* =============================================================================================== */

export function latticeTower(p: TowerParams): ModelSpec {
  switch (p.variant) {
    case 'portal':
      return portalTower(p)
    case 'uch-ustunli':
      return threeColumnTower(p)
    case 'erkin':
      return gobletTower(p)
    default:
      return standardTower(p)
  }
}

function sizes(p: TowerParams) {
  const anchor = p.variant === 'anker-burchak'
  const leg = clamp(0.07 + p.L * 0.022, 0.085, 0.34) * (anchor ? 1.25 : 1)
  return { anchor, leg, br: leg * 0.55, discs: discsFor(p.voltage), k: p.H * 0.1 }
}

function towerDims(p: TowerParams, side: number): DimLine[] {
  return [
    { key: 'H', value: p.H, a: v(-side, 0, 0), b: v(-side, p.H, 0), side: v(-1, 0, 0) },
    { key: 'h', value: p.h, a: v(side, 0, 0), b: v(side, p.h, 0), side: v(1, 0, 0) },
    { key: 'L', value: p.L, a: v(-p.L / 2, 0, 0), b: v(p.L / 2, 0, 0), side: v(0, -1, 0) },
  ]
}

/** Oraliq / anker-burchak / o'tish tayanchi (konussimon tana + traversalar) */
function standardTower(p: TowerParams): ModelSpec {
  const { anchor, leg, br, discs, k } = sizes(p)
  const { H, h, L } = p
  const t0 = p.traverseLengths[0] ?? 2
  const t1 = p.traverseLengths[1] ?? t0
  const wTop = clamp(L * (anchor ? 0.3 : 0.34), 0.5, 3.2)
  const strLen = discs * 0.17 + 0.5
  const levelsN = p.circuits === 2 ? 3 : 2
  let dv = anchor ? Math.max(2.2, 1.6 + p.voltage / 90) : Math.max(2.4, strLen + 1.0)
  const maxDv = (H - 1.8 - h - 0.8) / (levelsN - 1)
  dv = Math.max(1.2, Math.min(dv, maxDv))

  type Arm = { y: number; side: -1 | 1; len: number }
  const arms: Arm[] = []
  if (p.circuits === 2) {
    const lens = [t0, t1, t0]
    for (let i = 0; i < 3; i++) for (const s of [-1, 1] as const) arms.push({ y: h + i * dv, side: s, len: lens[i] })
  } else {
    arms.push({ y: h, side: -1, len: t1 }, { y: h, side: 1, len: t0 }, { y: h + dv, side: 1, len: t0 })
  }
  const lastY = h + (levelsN - 1) * dv
  const bodyTop = Math.min(lastY + 0.9, H - 1.2)
  const waistY = h
  const y1 = BASE_Y + (waistY - BASE_Y) * 0.42

  const wAt = (y: number) => (y >= waistY ? wTop : lerp(L, wTop, (y - BASE_Y) / (waistY - BASE_Y)))

  const fnd = new PartBuilder('foundation', 'foundation', v(0, -0.6 * k, 0))
  foundation(
    fnd,
    [
      [-L / 2, -L / 2],
      [L / 2, -L / 2],
      [L / 2, L / 2],
      [-L / 2, L / 2],
    ],
    leg,
  )

  const lower = new PartBuilder('lower', 'lowerSection', v(0, 0, 0))
  latticeColumn(lower, { y0: BASE_Y, y1, cx0: 0, cx1: 0, w0: L, w1: wAt(y1), brace: anchor ? 'X' : 'K', leg, br })
  const middle = new PartBuilder('middle', 'middleSection', v(0, 0.55 * k, 0))
  latticeColumn(middle, { y0: y1, y1: waistY, cx0: 0, cx1: 0, w0: wAt(y1), w1: wTop, brace: 'X', leg: leg * 0.92, br })
  const upper = new PartBuilder('upper', 'upperSection', v(0, 1.1 * k, 0))
  latticeColumn(upper, { y0: waistY, y1: bodyTop, cx0: 0, cx1: 0, w0: wTop, w1: wTop, brace: anchor ? 'X' : 'Z', leg: leg * 0.85, br: br * 0.9 })

  const peak = new PartBuilder('peak', 'groundWire', v(0, 1.7 * k, 0))
  latticeColumn(peak, { y0: bodyTop, y1: H - 0.15, cx0: 0, cx1: 0, w0: wTop, w1: 0.16, brace: 'Z', leg: leg * 0.7, br: br * 0.8, diaphragm: false })
  peak.block(v(0, H - 0.08, 0), v(0.22, 0.16, 0.22))
  peak.tube(v(0, H - 0.05, -2.2), v(0, H - 0.05, 2.2), 0.022, 'cable')

  const travL = new PartBuilder('traverse-l', 'traverse', v(-0.9 * k, 1.1 * k, 0), 'L')
  const travR = new PartBuilder('traverse-r', 'traverse', v(0.9 * k, 1.1 * k, 0), 'R')
  const insL = new PartBuilder('insulators-l', 'insulators', v(-1.5 * k, 0.5 * k, 0), 'L')
  const insR = new PartBuilder('insulators-r', 'insulators', v(1.5 * k, 0.5 * k, 0), 'R')

  for (const a of arms) {
    const tb = a.side < 0 ? travL : travR
    const ib = a.side < 0 ? insL : insR
    const hw = wTop / 2
    const tipX = a.side * Math.max(a.len, hw + 0.8)
    const tieH = clamp(a.len * 0.42, 0.7, 3.2)
    const tip = v(tipX, a.y, 0)
    const bs = br * (anchor ? 1.4 : 1.15)
    for (const z of [-hw, hw]) {
      const root = v(a.side * hw, a.y, z)
      const rootUp = v(a.side * hw, a.y + tieH, z)
      tb.angle(root, tip, bs)
      tb.angle(rootUp, tip, bs * 0.9)
      // panjara: vertikal va diagonal tirgaklar
      const nSub = Math.max(2, Math.round(a.len / 1.1))
      for (let i = 1; i < nSub; i++) {
        const t = i / nSub
        const lo = root.clone().lerp(tip, t)
        const hi = rootUp.clone().lerp(tip, t)
        tb.angle(lo, hi, br * 0.7)
        const loPrev = root.clone().lerp(tip, (i - 1) / nSub)
        tb.angle(loPrev, hi, br * 0.6)
      }
    }
    // pastki tekislikdagi ko'ndalang bog'lovchilar
    tb.angle(v(a.side * hw, a.y, -hw), v(tipX * 0.55 + a.side * hw * 0.45, a.y, hw * 0.45), br * 0.7)
    tb.block(v(tipX, a.y - 0.04, 0), v(0.22, 0.04, 0.22))
    if (anchor) {
      // anker tayanch: tortuvchi (natyajnoy) gorizontal girlyandalar ikki tomonga
      for (const dz of [-1, 1]) {
        const end = insulatorString(ib, v(tipX, a.y - 0.1, dz * 0.12), v(0, -0.12, dz).normalize(), discs, {
          conductor: v(0, 0, dz * 1.6),
        })
        void end
      }
      // shleyf (jumper)
      const pts: V3[] = []
      const dz = discs * 0.17 + 0.5
      for (let i = 0; i <= 8; i++) {
        const t = i / 8
        pts.push(v(tipX, a.y - 0.1 - dz * 0.12 - Math.sin(t * Math.PI) * 0.9, lerp(-dz, dz, t)))
      }
      ib.polyTube(pts, 0.03, 'cable')
    } else {
      insulatorString(ib, v(tipX, a.y - 0.06, 0), v(0, -1, 0), discs, { conductor: v(0, 0, 2.6) })
    }
  }

  const maxHalf = Math.max(...arms.map((a) => a.len), L / 2)
  const dims = towerDims(p, maxHalf + Math.max(1.2, H * 0.06))
  const parts: PartSpec[] = [fnd, lower, middle, upper, peak, travL, travR, insL, insR].map((b) => b.done())
  return finalizeSpec(parts, dims, { H, h, L, traverse: Math.max(t0, t1) })
}

/** Erkin turuvchi "ryumka" tayanch (330–750 kV, 1 zanjir): bel, ikki ustun, gorizontal traversa */
function gobletTower(p: TowerParams): ModelSpec {
  const { leg, br, discs, k } = sizes(p)
  const { H, h, L } = p
  const t = Math.max(p.traverseLengths[0] ?? 6, L * 0.6)
  const strLen = discs * 0.17 + 0.5
  const tH = clamp(t * 0.16, 1.4, 3.0)
  const peakH = Math.max(1.6, H - (h + tH))
  const waistY = h * 0.6
  const wWaist = clamp(L * 0.3, 1.2, 3.4)
  const cTop = clamp(L * 0.16, 0.9, 2.2)

  const fnd = new PartBuilder('foundation', 'foundation', v(0, -0.6 * k, 0))
  foundation(
    fnd,
    [
      [-L / 2, -L / 2],
      [L / 2, -L / 2],
      [L / 2, L / 2],
      [-L / 2, L / 2],
    ],
    leg,
  )
  const y1 = BASE_Y + (waistY - BASE_Y) * 0.45
  const wAt = (y: number) => lerp(L, wWaist, (y - BASE_Y) / (waistY - BASE_Y))
  const lower = new PartBuilder('lower', 'lowerSection', v(0, 0, 0))
  latticeColumn(lower, { y0: BASE_Y, y1, cx0: 0, cx1: 0, w0: L, w1: wAt(y1), brace: 'K', leg, br })
  const middle = new PartBuilder('middle', 'middleSection', v(0, 0.5 * k, 0))
  latticeColumn(middle, { y0: y1, y1: waistY, cx0: 0, cx1: 0, w0: wAt(y1), w1: wWaist, brace: 'X', leg: leg * 0.92, br })

  const upper = new PartBuilder('upper', 'upperSection', v(0, 1.0 * k, 0))
  for (const s of [-1, 1]) {
    latticeColumn(upper, {
      y0: waistY,
      y1: h,
      cx0: (s * wWaist) / 4,
      cx1: s * t * 0.5,
      w0: wWaist / 2,
      w1: cTop,
      d0: wWaist,
      d1: cTop,
      brace: 'X',
      leg: leg * 0.85,
      br: br * 0.9,
    })
  }
  // traversa: to'g'ri burchakli fazoviy ferma
  const trav = new PartBuilder('traverse', 'traverse', v(0, 1.6 * k, 0))
  const x0 = -t - 0.5
  const x1 = t + 0.5
  const dd = cTop / 2
  const ch = (y: number, z: number) => [v(x0, y, z), v(x1, y, z)] as const
  for (const y of [h, h + tH]) for (const z of [-dd, dd]) trav.angle(...ch(y, z), leg * 0.8)
  const nP = Math.max(4, Math.round((x1 - x0) / tH))
  for (let i = 0; i <= nP; i++) {
    const x = lerp(x0, x1, i / nP)
    const xn = lerp(x0, x1, (i + 1) / nP)
    for (const z of [-dd, dd]) {
      trav.angle(v(x, h, z), v(x, h + tH, z), br * 0.8)
      if (i < nP) trav.angle(v(x, h, z), v(xn, h + tH, z), br * 0.75)
    }
    trav.angle(v(x, h, -dd), v(x, h, dd), br * 0.7)
    trav.angle(v(x, h + tH, -dd), v(x, h + tH, dd), br * 0.7)
  }
  const ins = new PartBuilder('insulators', 'insulators', v(0, -0.4 * k, 0.9 * k))
  for (const x of [-t, 0, t]) {
    // 500–750 kV: V-simon girlyanda
    if (p.voltage >= 500) {
      const bottom = v(x, h - strLen * 0.9, 0)
      for (const dx of [-1, 1]) {
        const top = v(x + dx * strLen * 0.45, h - 0.05, 0)
        insulatorString(ins, top, bottom.clone().sub(top).normalize(), discs)
      }
      ins.block(bottom, v(0.5, 0.12, 0.3), 'dark')
      ins.tube(bottom.clone().add(v(0, -0.08, -2.6)), bottom.clone().add(v(0, -0.08, 2.6)), 0.04, 'cable')
    } else insulatorString(ins, v(x, h - 0.05, 0), v(0, -1, 0), discs, { conductor: v(0, 0, 2.6) })
  }
  const peak = new PartBuilder('peak', 'groundWire', v(0, 2.2 * k, 0))
  for (const s of [-1, 1]) {
    latticeColumn(peak, { y0: h + tH, y1: H - 0.1, cx0: s * t * 0.5, cx1: s * t * 0.5, w0: cTop, w1: 0.16, brace: 'Z', leg: leg * 0.6, br: br * 0.7, diaphragm: false })
    peak.tube(v(s * t * 0.5, H - 0.05, -2.4), v(s * t * 0.5, H - 0.05, 2.4), 0.022, 'cable')
  }
  void peakH
  const dims = towerDims(p, t + 2)
  return finalizeSpec([fnd, lower, middle, upper, trav, ins, peak].map((b) => b.done()), dims, { H, h, L, traverse: t })
}

/** Portal tayanch (ПП500/ПП750): ikki ustun, gorizontal rigel, ruxlangan troslar */
function portalTower(p: TowerParams): ModelSpec {
  const { leg, br, discs, k } = sizes(p)
  const { H, h, L } = p
  const S = L
  const t = Math.max(p.traverseLengths[0] ?? S * 0.8, S / 2 + 2)
  const cw = clamp(S * 0.1, 1.1, 2.2)
  const rH = clamp(S * 0.11, 1.6, 2.8)
  const peakH = 2.2
  const rigelTop = H - peakH
  const rigelY = rigelTop - rH
  const strLen = discs * 0.17 + 0.5
  const midY = rigelY * 0.48

  const fnd = new PartBuilder('foundation', 'foundation', v(0, -0.6 * k, 0))
  foundation(
    fnd,
    [
      [-S / 2, 0],
      [S / 2, 0],
    ],
    leg * 1.4,
  )
  for (const s of [-1, 1])
    for (const z of [-1, 1]) fnd.block(v(s * (S / 2 + S * 0.12), 0.2, z * H * 0.5), v(0.7, 0.4, 0.7), 'concrete')

  const cols = [-1, 1].map((s) => {
    const c = new PartBuilder(s < 0 ? 'column-l' : 'column-r', 'column', v(s * 0.9 * k, 0.3 * k, 0), s < 0 ? 'L' : 'R')
    const x = (s * S) / 2
    latticeColumn(c, { y0: BASE_Y, y1: midY, cx0: x, cx1: x, w0: 0.45, w1: cw, brace: 'X', leg: leg * 0.9, br })
    latticeColumn(c, { y0: midY, y1: rigelY, cx0: x, cx1: x, w0: cw, w1: cw * 0.7, brace: 'X', leg: leg * 0.85, br })
    return c
  })
  const rigel = new PartBuilder('rigel', 'rigel', v(0, 1.4 * k, 0))
  const dd = (cw * 0.7) / 2
  const x0 = -t - 0.6
  const x1 = t + 0.6
  for (const y of [rigelY, rigelTop]) for (const z of [-dd, dd]) rigel.angle(v(x0, y, z), v(x1, y, z), leg * 0.85)
  const nP = Math.max(6, Math.round((x1 - x0) / rH))
  for (let i = 0; i <= nP; i++) {
    const x = lerp(x0, x1, i / nP)
    const xn = lerp(x0, x1, (i + 1) / nP)
    for (const z of [-dd, dd]) {
      rigel.angle(v(x, rigelY, z), v(x, rigelTop, z), br * 0.8)
      if (i < nP) rigel.angle(i % 2 ? v(x, rigelY, z) : v(x, rigelTop, z), i % 2 ? v(xn, rigelTop, z) : v(xn, rigelY, z), br * 0.75)
    }
    rigel.angle(v(x, rigelTop, -dd), v(x, rigelTop, dd), br * 0.7)
  }
  const guys = new PartBuilder('guys', 'guys', v(0, 0, 1.2 * k))
  for (const s of [-1, 1])
    for (const z of [-1, 1]) {
      const top = v((s * S) / 2, rigelY - 0.4, z * dd)
      guys.tube(top, v(s * (S / 2 + S * 0.12), 0.4, z * H * 0.5), 0.035, 'cable')
    }
  const ins = new PartBuilder('insulators', 'insulators', v(0, -0.6 * k, 0.8 * k))
  for (const x of [-t, 0, t]) {
    if (p.voltage >= 500) {
      const bottom = v(x, rigelY - strLen * 0.9, 0)
      for (const dx of [-1, 1]) {
        const top = v(x + dx * strLen * 0.42, rigelY - 0.05, 0)
        insulatorString(ins, top, bottom.clone().sub(top).normalize(), discs)
      }
      ins.block(bottom, v(0.6, 0.14, 0.4), 'dark')
      ins.tube(bottom.clone().add(v(0, -0.1, -3)), bottom.clone().add(v(0, -0.1, 3)), 0.045, 'cable')
    } else insulatorString(ins, v(x, rigelY - 0.05, 0), v(0, -1, 0), discs, { conductor: v(0, 0, 3) })
  }
  const peak = new PartBuilder('peak', 'groundWire', v(0, 2.2 * k, 0))
  for (const s of [-1, 1]) {
    latticeColumn(peak, { y0: rigelTop, y1: H - 0.1, cx0: (s * S) / 2, cx1: (s * S) / 2, w0: dd * 2, w1: 0.15, brace: 'Z', leg: leg * 0.55, br: br * 0.6, diaphragm: false })
    peak.tube(v((s * S) / 2, H - 0.05, -2.4), v((s * S) / 2, H - 0.05, 2.4), 0.022, 'cable')
  }
  const dims: DimLine[] = [
    { key: 'H', value: H, a: v(-t - 2.4, 0, 0), b: v(-t - 2.4, H, 0), side: v(-1, 0, 0) },
    { key: 'h', value: h, a: v(t + 2.4, 0, 0), b: v(t + 2.4, h, 0), side: v(1, 0, 0) },
    { key: 'L', value: L, a: v(-S / 2, 0, 0), b: v(S / 2, 0, 0), side: v(0, -1, 0) },
  ]
  return finalizeSpec([fnd, ...cols, rigel, guys, ins, peak].map((b) => b.done()), dims, { H, h, L, traverse: t })
}

/** Uch ustunli anker-burchak tayanch (УСК750): har faza alohida panjarali ustunda */
function threeColumnTower(p: TowerParams): ModelSpec {
  const { leg, br, discs, k } = sizes(p)
  const { H, h, L } = p
  const S = Math.max(p.traverseLengths[0] ?? 9, L * 0.75)
  const bw = clamp(L / 3, 1.6, 4.5)
  const topY = h + 1.6
  const fnd = new PartBuilder('foundation', 'foundation', v(0, -0.6 * k, 0))
  const pts: [number, number][] = []
  for (const x of [-S, 0, S]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pts.push([x + (a * bw) / 2, (b * bw) / 2])
  foundation(fnd, pts, leg * 1.05)
  const cols = [-1, 0, 1].map((i) => {
    const c = new PartBuilder(`column-${i + 2}`, 'column', v(i * 1.0 * k, 0.4 * k, 0), String(i + 2))
    const x = i * S
    const mid = BASE_Y + (topY - BASE_Y) * 0.5
    latticeColumn(c, { y0: BASE_Y, y1: mid, cx0: x, cx1: x, w0: bw, w1: lerp(bw, 1.1, 0.55), brace: 'K', leg, br })
    latticeColumn(c, { y0: mid, y1: topY, cx0: x, cx1: x, w0: lerp(bw, 1.1, 0.55), w1: 1.1, brace: 'X', leg: leg * 0.9, br })
    // yuqoridagi ko'ndalang kronshteyn
    c.angle(v(x - 0.55, h, -2.2), v(x - 0.55, h, 2.2), leg * 0.9)
    c.angle(v(x + 0.55, h, -2.2), v(x + 0.55, h, 2.2), leg * 0.9)
    c.angle(v(x - 0.55, topY, 0), v(x - 0.55, h, 2.2), br)
    c.angle(v(x - 0.55, topY, 0), v(x - 0.55, h, -2.2), br)
    c.angle(v(x + 0.55, topY, 0), v(x + 0.55, h, 2.2), br)
    c.angle(v(x + 0.55, topY, 0), v(x + 0.55, h, -2.2), br)
    return c
  })
  const ins = new PartBuilder('insulators', 'insulators', v(0, 0.3 * k, 1.2 * k))
  for (const x of [-S, 0, S])
    for (const dz of [-1, 1]) insulatorString(ins, v(x, h - 0.1, dz * 2.25), v(0, -0.1, dz).normalize(), discs, { conductor: v(0, 0, dz * 2) })
  const peak = new PartBuilder('peak', 'groundWire', v(0, 1.8 * k, 0))
  for (const x of [-S, S]) {
    latticeColumn(peak, { y0: topY, y1: H - 0.1, cx0: x, cx1: x, w0: 1.1, w1: 0.15, brace: 'Z', leg: leg * 0.6, br: br * 0.6, diaphragm: false })
    peak.tube(v(x, H - 0.05, -2.4), v(x, H - 0.05, 2.4), 0.022, 'cable')
  }
  const dims: DimLine[] = [
    { key: 'H', value: H, a: v(-S - bw - 1.5, 0, 0), b: v(-S - bw - 1.5, H, 0), side: v(-1, 0, 0) },
    { key: 'h', value: h, a: v(S + bw + 1.5, 0, 0), b: v(S + bw + 1.5, h, 0), side: v(1, 0, 0) },
    { key: 'L', value: L, a: v(-L / 2, 0, 0), b: v(L / 2, 0, 0), side: v(0, -1, 0) },
  ]
  return finalizeSpec([fnd, ...cols, ins, peak].map((b) => b.done()), dims, { H, h, L, traverse: S })
}
