import * as THREE from 'three'
import type { GeneratorParams } from '@/data/types'
import { PartBuilder, finalizeSpec, v, lerp, clamp, type DimLine, type ModelSpec } from '../builder'
import { taperedShaft } from './shared'

type P<K extends GeneratorParams['kind']> = Extract<GeneratorParams, { kind: K }>

/* ------------------------------------- Qo'shtavr balka ------------------------------------- */
export function iBeam(p: P<'iBeam'>): ModelSpec {
  const { length: L, height: h, width: b } = p
  const tf = h * 0.06
  const tw = h * 0.035
  const y0 = 0.28
  const k = Math.max(L * 0.035, h * 1.4)
  const sup = new PartBuilder('supports', 'supports', v(0, -k * 0.6, 0))
  for (const x of [-L / 2 + 0.5, L / 2 - 0.5]) sup.block(v(x, y0 / 2, 0), v(0.5, y0, b + 0.3), 'concrete')
  const top = new PartBuilder('flange-top', 'flangeTop', v(0, k, 0))
  top.block(v(0, y0 + h - tf / 2, 0), v(L, tf, b))
  const web = new PartBuilder('web', 'web', v(0, 0, k * 0.8))
  web.block(v(0, y0 + h / 2, 0), v(L, h - 2 * tf, tw))
  const bot = new PartBuilder('flange-bottom', 'flangeBottom', v(0, -k * 0.35, 0))
  bot.block(v(0, y0 + tf / 2, 0), v(L, tf, b))
  const ends = [-1, 1].map((s) => {
    const e = new PartBuilder(s < 0 ? 'end-l' : 'end-r', 'endPlates', v(s * k * 1.2, 0, 0), s < 0 ? 'L' : 'R')
    const x = s * (L / 2 + 0.01)
    e.block(v(x, y0 + h / 2, 0), v(0.02, h + 0.06, b + 0.04))
    for (const by of [0.22, 0.5, 0.78]) for (const bz of [-1, 1]) e.tube(v(x - s * 0.02, y0 + h * by, (bz * b) / 3.2), v(x + s * 0.04, y0 + h * by, (bz * b) / 3.2), 0.024)
    return e
  })
  const st = new PartBuilder('stiffeners', 'stiffeners', v(0, 0, -k * 0.8))
  const nS = Math.max(2, Math.round(L / 1.5))
  for (let i = 1; i < nS; i++) {
    const x = -L / 2 + (L * i) / nS
    for (const s of [-1, 1]) st.block(v(x, y0 + h / 2, (s * (b / 2 + tw / 2)) / 2), v(0.012, h - 2 * tf, b / 2 - tw / 2))
  }
  const dims: DimLine[] = [
    { key: 'L', value: L, a: v(-L / 2, 0, 0), b: v(L / 2, 0, 0), side: v(0, -1, 0) },
    { key: 'H', value: h, a: v(L / 2 + 0.3, y0, 0), b: v(L / 2 + 0.3, y0 + h, 0), side: v(1, 0, 0) },
  ]
  return finalizeSpec([sup, bot, web, top, st, ...ends].map((x) => x.done()), dims, { L, H: h, B: b })
}

/* ------------------------------------- Shveller (progon) ------------------------------------- */
export function channel(p: P<'channel'>): ModelSpec {
  const { length: L, height: h, width: b } = p
  const tf = h * 0.04
  const tw = h * 0.025
  const y0 = 0.25
  const k = Math.max(L * 0.04, h * 1.6)
  const sup = new PartBuilder('supports', 'supports', v(0, -k * 0.5, 0))
  for (const x of [-L / 2 + 0.4, L / 2 - 0.4]) sup.block(v(x, y0 / 2, 0), v(0.4, y0, b + 0.3), 'concrete')
  const web = new PartBuilder('web', 'web', v(0, 0, -k * 0.8))
  web.block(v(0, y0 + h / 2, -b / 2 + tw / 2), v(L, h, tw))
  // montaj teshiklari (bolt boshchalari sifatida)
  for (let i = 0; i < Math.round(L / 0.6); i++) {
    const x = -L / 2 + 0.3 + i * 0.6
    web.tube(v(x, y0 + h / 2, -b / 2 - 0.02), v(x, y0 + h / 2, -b / 2 + tw + 0.02), 0.022, 'dark')
  }
  const top = new PartBuilder('flange-top', 'flangeTop', v(0, k, 0))
  top.block(v(0, y0 + h - tf / 2, 0), v(L, tf, b))
  const bot = new PartBuilder('flange-bottom', 'flangeBottom', v(0, -k * 0.3, 0))
  bot.block(v(0, y0 + tf / 2, 0), v(L, tf, b))
  const dims: DimLine[] = [
    { key: 'L', value: L, a: v(-L / 2, 0, 0), b: v(L / 2, 0, 0), side: v(0, -1, 0) },
    { key: 'H', value: h, a: v(L / 2 + 0.25, y0, 0), b: v(L / 2 + 0.25, y0 + h, 0), side: v(1, 0, 0) },
  ]
  return finalizeSpec([sup, web, top, bot].map((x) => x.done()), dims, { L, H: h, B: b })
}

/* ------------------------------------- Kolonna ------------------------------------- */
export function column(p: P<'column'>): ModelSpec {
  const { height: H, size: s, section } = p
  const k = H * 0.12
  const plate = s * 1.6 + 0.15
  const fnd = new PartBuilder('foundation', 'foundation', v(0, -k * 0.9, 0))
  fnd.block(v(0, 0.2, 0), v(plate + 0.5, 0.4, plate + 0.5), 'concrete')
  const base = new PartBuilder('base-plate', 'basePlate', v(0, -k * 0.45, 0))
  base.block(v(0, 0.42, 0), v(plate, 0.04, plate))
  const bolts = new PartBuilder('anchor-bolts', 'anchorBolts', v(0, -k * 0.2, k * 0.6))
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const bx = x * plate * 0.38
    const bz = z * plate * 0.38
    bolts.tube(v(bx, 0.1, bz), v(bx, 0.6, bz), 0.036)
    bolts.block(v(bx, 0.47, bz), v(0.07, 0.04, 0.07))
  }
  const shaft = new PartBuilder('shaft', 'shaft', v(0, 0, 0))
  const y0 = 0.44
  const b = s * 0.75
  if (section === 'I') {
    const tf = s * 0.06
    shaft.block(v(0, y0 + (H - y0) / 2, s / 2 - tf / 2), v(b, H - y0, tf))
    shaft.block(v(0, y0 + (H - y0) / 2, -s / 2 + tf / 2), v(b, H - y0, tf))
    shaft.block(v(0, y0 + (H - y0) / 2, 0), v(s * 0.04, H - y0, s - 2 * tf))
  } else {
    taperedShaft(shaft, y0, H, s / 2, s / 2, { high: 32, low: 14 })
  }
  const ribs = new PartBuilder('ribs', 'ribs', v(k * 0.5, 0, 0))
  const rr = section === 'I' ? b / 2 : s / 2
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + (section === 'I' ? 0 : Math.PI / 4)
    ribs.block(v(Math.cos(a) * (rr + 0.08), y0 + 0.18, Math.sin(a) * (rr + 0.08)), v(0.16, 0.36, 0.016), 'steel', new THREE.Euler(0, -a, 0))
  }
  // konsol (kran osti balkasi uchun tayanch)
  const br = new PartBuilder('bracket', 'bracket', v(k * 0.9, 0.2 * k, 0))
  const yb = H * 0.68
  br.block(v(rr + 0.3, yb, 0), v(0.6, 0.3, s * 0.55))
  br.block(v(rr + 0.3, yb - 0.25, 0), v(0.5, 0.2, 0.016))
  const cap = new PartBuilder('cap-plate', 'capPlate', v(0, k, 0))
  cap.block(v(0, H + 0.015, 0), v(s * 1.05 + 0.08, 0.03, s * 1.05 + 0.08))
  const dims: DimLine[] = [
    { key: 'H', value: H, a: v(-plate, 0, 0), b: v(-plate, H, 0), side: v(-1, 0, 0) },
    { key: 'L', value: plate, a: v(-plate / 2, 0, 0), b: v(plate / 2, 0, 0), side: v(0, -1, 0) },
  ]
  return finalizeSpec([fnd, base, bolts, shaft, ribs, br, cap].map((x) => x.done()), dims, { H, L: plate })
}

/* ------------------------------------- Fazoviy ferma ------------------------------------- */
export function spaceTruss(p: P<'spaceTruss'>): ModelSpec {
  const { span: S, height: Ht, width: W } = p
  const y0 = 3.2
  const dC = clamp(Ht * 0.06, 0.1, 0.22)
  const dW = dC * 0.6
  const n = Math.max(4, Math.round(S / Ht / 1.0))
  const pn = S / n
  const k = S * 0.06
  const top = new PartBuilder('top-chord', 'topChord', v(0, k, 0))
  const bot = new PartBuilder('bottom-chord', 'bottomChord', v(0, -k * 0.7, 0))
  const lat = new PartBuilder('lattice', 'lattice', v(0, 0, k * 0.9))
  const sup = new PartBuilder('supports', 'supports', v(0, -k * 1.3, 0))
  const yt = y0 + Ht
  for (const z of [-W / 2, W / 2]) top.tube(v(-S / 2, yt, z), v(S / 2, yt, z), dC)
  bot.tube(v(-S / 2 + pn / 2, y0, 0), v(S / 2 - pn / 2, y0, 0), dC)
  for (let j = 0; j <= n; j++) {
    const x = -S / 2 + j * pn
    top.tube(v(x, yt, -W / 2), v(x, yt, W / 2), dW * 0.9)
    if (j < n) top.tube(v(x, yt, -W / 2), v(x + pn, yt, W / 2), dW * 0.7)
  }
  for (let i = 0; i < n; i++) {
    const xb = -S / 2 + (i + 0.5) * pn
    const b = v(xb, y0, 0)
    for (const z of [-W / 2, W / 2]) {
      lat.tube(b, v(xb - pn / 2, yt, z), dW)
      lat.tube(b, v(xb + pn / 2, yt, z), dW)
    }
  }
  for (const s of [-1, 1]) {
    for (const z of [-W / 2, W / 2]) {
      sup.tube(v((s * S) / 2, 0.4, z), v((s * S) / 2, yt - dC / 2, z), 0.28)
      sup.block(v((s * S) / 2, 0.2, z), v(0.7, 0.4, 0.7), 'concrete')
    }
    sup.block(v((s * S) / 2, yt - dC / 2 - 0.15, 0), v(0.4, 0.3, W + 0.4))
  }
  const dims: DimLine[] = [
    { key: 'L', value: S, a: v(-S / 2, 0, 0), b: v(S / 2, 0, 0), side: v(0, -1, 0) },
    { key: 'H', value: Ht, a: v(S / 2 + 1, y0, 0), b: v(S / 2 + 1, yt, 0), side: v(1, 0, 0) },
  ]
  return finalizeSpec([sup, bot, lat, top].map((x) => x.done()), dims, { L: S, H: Ht, B: W })
}

/* ------------------------------------- Maydoncha + zinapoya ------------------------------------- */
function stairFlight(pb: PartBuilder, rail: PartBuilder, x0: number, x1: number, H: number, z0: number, z1: number) {
  const run = x1 - x0
  const n = Math.max(3, Math.round(H / 0.19))
  for (const z of [z0, z1]) pb.bar(v(x0, 0, z), v(x1, H, z), 0.04, 0.2)
  for (let i = 1; i <= n; i++) {
    const t = (i - 0.5) / n
    pb.block(v(x0 + run * t, H * t - 0.02, (z0 + z1) / 2), v(Math.abs(run) / n + 0.04, 0.035, Math.abs(z1 - z0) - 0.05), 'dark')
  }
  for (const z of [z0, z1]) {
    rail.tube(v(x0, 1.0, z), v(x1, H + 1.0, z), 0.045)
    const posts = Math.max(2, Math.round(Math.hypot(run, H) / 1.2))
    for (let i = 0; i <= posts; i++) {
      const t = i / posts
      rail.tube(v(x0 + run * t, H * t, z), v(x0 + run * t, H * t + 1.0, z), 0.04)
    }
  }
}

export function platform(p: P<'platform'>): ModelSpec {
  const { width: W, depth: D, height: H, withStairs } = p
  const k = Math.max(W, H) * 0.12
  const cols = new PartBuilder('columns', 'column', v(0, -k * 0.3, 0))
  const frame = new PartBuilder('frame', 'frame', v(0, k * 0.4, 0))
  const grat = new PartBuilder('grating', 'grating', v(0, k * 1.0, 0))
  const rail = new PartBuilder('railing', 'railing', v(0, k * 1.6, 0))
  const brace = new PartBuilder('bracing', 'bracing', v(0, 0, -k))
  const stairs = new PartBuilder('stairs', 'stairs', v(k * 1.2, 0, 0))
  const xs = W > 4 ? [-W / 2, 0, W / 2] : [-W / 2, W / 2]
  for (const x of xs)
    for (const z of [-D / 2, D / 2]) {
      cols.block(v(x, 0.1, z), v(0.45, 0.2, 0.45), 'concrete')
      cols.block(v(x, 0.22, z), v(0.32, 0.03, 0.32))
      cols.bar(v(x, 0.23, z), v(x, H - 0.2, z), 0.2, 0.2)
    }
  const yb = H - 0.1
  for (const z of [-D / 2, D / 2]) frame.bar(v(-W / 2 - 0.1, yb, z), v(W / 2 + 0.1, yb, z), 0.2, 0.1)
  for (const x of xs) frame.bar(v(x, yb, -D / 2), v(x, yb, D / 2), 0.2, 0.1)
  for (let x = -W / 2 + 1; x < W / 2 - 0.2; x += 1) frame.bar(v(x, yb + 0.02, -D / 2), v(x, yb + 0.02, D / 2), 0.14, 0.07)
  // panjarali pol (reshetka)
  const nb = Math.round(W / 0.1)
  for (let i = 0; i <= nb; i++) {
    const x = -W / 2 + (W * i) / nb
    grat.block(v(x, H + 0.015, 0), v(0.006, 0.03, D), 'steel')
  }
  for (let z = -D / 2; z <= D / 2 + 0.01; z += 0.5) grat.block(v(0, H + 0.025, z), v(W, 0.01, 0.006))
  grat.block(v(0, H + 0.02, -D / 2), v(W, 0.05, 0.01))
  grat.block(v(0, H + 0.02, D / 2), v(W, 0.05, 0.01))
  // to'siqlar
  const stairZ0 = D / 2 - 1.05
  const sides: [number, number, number, number][] = [
    [-W / 2, -D / 2, W / 2, -D / 2],
    [-W / 2, -D / 2, -W / 2, D / 2],
    [-W / 2, D / 2, W / 2, D / 2],
    [W / 2, -D / 2, W / 2, withStairs ? stairZ0 : D / 2],
  ]
  for (const [ax, az, bx, bz] of sides) {
    const len = Math.hypot(bx - ax, bz - az)
    const n = Math.max(1, Math.round(len / 1.5))
    for (const hh of [1.1, 0.55]) rail.tube(v(ax, H + hh, az), v(bx, H + hh, bz), hh > 1 ? 0.045 : 0.03)
    rail.block(v((ax + bx) / 2, H + 0.08, (az + bz) / 2), v(Math.abs(bx - ax) + 0.006, 0.1, Math.abs(bz - az) + 0.006))
    for (let i = 0; i <= n; i++) rail.tube(v(lerp(ax, bx, i / n), H, lerp(az, bz, i / n)), v(lerp(ax, bx, i / n), H + 1.1, lerp(az, bz, i / n)), 0.04)
  }
  // bog'lovchilar (vertikal X)
  for (let i = 0; i < xs.length - 1; i++) {
    brace.tube(v(xs[i], 0.3, -D / 2), v(xs[i + 1], H - 0.25, -D / 2), 0.06)
    brace.tube(v(xs[i + 1], 0.3, -D / 2), v(xs[i], H - 0.25, -D / 2), 0.06)
  }
  if (withStairs) stairFlight(stairs, stairs, W / 2 + H * 1.05, W / 2, H, D / 2 - 0.05, stairZ0)
  const dims: DimLine[] = [
    { key: 'L', value: W, a: v(-W / 2, 0, 0), b: v(W / 2, 0, 0), side: v(0, -1, 0) },
    { key: 'H', value: H, a: v(-W / 2 - 0.8, 0, 0), b: v(-W / 2 - 0.8, H, 0), side: v(-1, 0, 0) },
  ]
  return finalizeSpec([cols, brace, frame, grat, rail, stairs].map((x) => x.done()), dims, { L: W, H, B: D })
}

export function stairs(p: P<'stairs'>): ModelSpec {
  const { height: H, width: W } = p
  const run = H * 1.2
  const k = H * 0.25
  const st = new PartBuilder('stairs', 'stairs', v(0, 0, 0))
  const rail = new PartBuilder('railing', 'railing', v(0, k, 0))
  const land = new PartBuilder('landing', 'frame', v(k, k * 0.4, 0))
  const sup = new PartBuilder('supports', 'supports', v(k * 0.6, -k * 0.6, 0))
  const x0 = -run / 2
  const x1 = run / 2
  // stringerlar va pog'onalar
  for (const z of [-W / 2, W / 2]) st.bar(v(x0, 0, z), v(x1, H, z), 0.04, 0.2)
  const n = Math.round(H / 0.18)
  for (let i = 1; i <= n; i++) {
    const t = (i - 0.5) / n
    st.block(v(x0 + run * t, H * t - 0.02, 0), v(run / n + 0.04, 0.035, W - 0.05), 'dark')
  }
  land.block(v(x1 + 0.6, H - 0.02, 0), v(1.2, 0.05, W + 0.1))
  for (const z of [-W / 2, W / 2]) land.bar(v(x1, H - 0.12, z), v(x1 + 1.2, H - 0.12, z), 0.18, 0.08)
  for (const z of [-W / 2, W / 2]) {
    sup.bar(v(x1 + 1.15, 0.05, z), v(x1 + 1.15, H - 0.18, z), 0.12, 0.12)
    sup.block(v(x1 + 1.15, 0.03, z), v(0.3, 0.06, 0.3), 'concrete')
    sup.block(v(x0 + 0.1, 0.03, z), v(0.3, 0.06, 0.3), 'concrete')
  }
  for (const z of [-W / 2 - 0.03, W / 2 + 0.03]) {
    rail.tube(v(x0, 1.0, z), v(x1, H + 1.0, z), 0.045)
    rail.tube(v(x0, 0.5, z), v(x1, H + 0.5, z), 0.03)
    rail.tube(v(x1, H + 1.0, z), v(x1 + 1.2, H + 1.0, z), 0.045)
    for (let i = 0; i <= 4; i++) {
      const t = i / 4
      rail.tube(v(x0 + run * t, H * t, z), v(x0 + run * t, H * t + 1.0, z), 0.04)
    }
    rail.tube(v(x1 + 1.2, H, z), v(x1 + 1.2, H + 1.0, z), 0.04)
  }
  rail.tube(v(x1 + 1.2, H + 1.0, -W / 2), v(x1 + 1.2, H + 1.0, W / 2), 0.045)
  const dims: DimLine[] = [
    { key: 'H', value: H, a: v(x0 - 0.6, 0, 0), b: v(x0 - 0.6, H, 0), side: v(-1, 0, 0) },
    { key: 'L', value: run, a: v(x0, 0, 0), b: v(x1, 0, 0), side: v(0, -1, 0) },
  ]
  return finalizeSpec([sup, st, land, rail].map((x) => x.done()), dims, { H, L: run, B: W })
}

/* ------------------------------------- Gridshell arka ------------------------------------- */
export function complexStructure(p: P<'complexStructure'>): ModelSpec {
  const { span: S, height: Hc, length: Lc } = p
  const nU = 18
  const nZ = Math.max(4, Math.round(Lc / 3))
  const k = S * 0.08
  const arches = new PartBuilder('arches', 'arches', v(0, 0, 0))
  const purl = new PartBuilder('purlins', 'purlins', v(0, k * 0.6, 0))
  const grid = new PartBuilder('gridshell', 'gridshell', v(0, k * 1.2, 0))
  const sup = new PartBuilder('supports', 'supports', v(0, -k * 0.6, 0))
  const base = 0.4
  const P = (u: number, j: number) => {
    const x = -S / 2 + S * u
    const y = base + Hc * (1 - Math.pow(2 * u - 1, 2))
    const z = -Lc / 2 + (Lc * j) / nZ
    return v(x, y, z)
  }
  for (let j = 0; j <= nZ; j++) {
    const pts = Array.from({ length: nU + 1 }, (_, i) => P(i / nU, j))
    arches.polyTube(pts, 0.24)
    for (const u of [0, 1]) {
      const f = P(u, j)
      sup.block(v(f.x, 0.2, f.z), v(0.8, 0.4, 0.8), 'concrete')
      sup.block(v(f.x, 0.42, f.z), v(0.5, 0.04, 0.5))
    }
  }
  for (const u of [0, 1]) sup.bar(P(u, 0).setY(base), P(u, nZ).setY(base), 0.3, 0.2)
  for (let j = 0; j < nZ; j++)
    for (let i = 0; i <= nU; i++) {
      purl.tube(P(i / nU, j), P(i / nU, j + 1), 0.12)
      if (i < nU) grid.tube((i + j) % 2 ? P(i / nU, j) : P((i + 1) / nU, j), (i + j) % 2 ? P((i + 1) / nU, j + 1) : P(i / nU, j + 1), 0.07)
    }
  const dims: DimLine[] = [
    { key: 'L', value: S, a: v(-S / 2, 0, 0), b: v(S / 2, 0, 0), side: v(0, -1, 0) },
    { key: 'H', value: Hc, a: v(S / 2 + 2, 0, 0), b: v(S / 2 + 2, Hc + base, 0), side: v(1, 0, 0) },
  ]
  return finalizeSpec([sup, arches, purl, grid].map((x) => x.done()), dims, { L: S, H: Hc, B: Lc })
}
