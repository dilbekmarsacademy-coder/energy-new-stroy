import * as THREE from 'three'
import type { GeneratorParams } from '@/data/types'
import { PartBuilder, finalizeSpec, v, lerp, type DimLine, type ModelSpec } from '../builder'
import { boltCircle, curveTube, padFoundation, taperedShaft } from './shared'

type P<K extends GeneratorParams['kind']> = Extract<GeneratorParams, { kind: K }>

/* ------------------------------------- Yoritish tayanchi ------------------------------------- */
export function lightPole(p: P<'lightPole'>): ModelSpec {
  const { H, variant, arms, reach } = p
  const k = H * 0.1
  const fnd = new PartBuilder('foundation', 'foundation', v(0, -k * 0.8, 0))
  const rBot = variant === 'magistral' ? 0.08 + H * 0.006 : variant === 'dekorativ' ? 0.11 : 0.065
  const rTop = variant === 'magistral' ? 0.045 : variant === 'dekorativ' ? 0.055 : 0.05
  const y0 = padFoundation(fnd, rBot * 2 + 0.2, rBot * 2 + 0.6, 4, variant === 'park' ? 0 : 4, rBot)
  const shaft = new PartBuilder('shaft', 'shaft', v(0, 0, 0))
  const radial = variant === 'magistral' ? { high: 8, low: 8 } : { high: 28, low: 12 }
  const topY = variant === 'park' ? H - 0.35 : H
  taperedShaft(shaft, y0, topY, rBot, rTop, radial)
  shaft.block(v(rBot * 0.95, y0 + 0.7, 0), v(0.02, 0.32, 0.1), 'dark') // servis lyugi
  if (variant === 'dekorativ') {
    taperedShaft(shaft, y0, y0 + 1.1, rBot * 1.55, rBot * 1.3, { high: 28, low: 12 })
    for (const y of [y0 + 1.15, y0 + 1.25, H * 0.62]) shaft.member('tube', v(0, y, 0), v(0, y + 0.05, 0), rBot * 2.4, rBot * 2.4)
  }
  const bracket = new PartBuilder('bracket', 'bracket', v(0, k * 0.8, 0))
  const lum = new PartBuilder('luminaire', 'luminaire', v(0, k * 1.8, 0))
  const dirs = arms === 2 ? [-1, 1] : [1]
  if (variant === 'park') {
    bracket.tube(v(0, topY - 0.02, 0), v(0, H - 0.1, 0), 0.09)
    lum.member('tube', v(0, H - 0.12, 0), v(0, H - 0.04, 0), 0.22, 0.22, 'dark')
    lum.sphere(v(0, H + 0.18, 0), 0.23, 'glass')
    lum.sphere(v(0, H + 0.16, 0), 0.08, 'led')
    lum.member('tube', v(0, H + 0.39, 0), v(0, H + 0.45, 0), 0.1, 0.1, 'dark')
  }
  for (const s of variant === 'park' ? [] : dirs) {
    if (variant === 'magistral') {
      const c = new THREE.QuadraticBezierCurve3(v(0, H - 0.5, 0), v(s * reach * 0.12, H + 0.25, 0), v(s * reach, H + 0.32, 0))
      curveTube(bracket, c, 0.032)
      const tip = v(s * reach, H + 0.32, 0)
      const rot = new THREE.Euler(0, 0, s * 0.08)
      lum.block(tip.clone().add(v(s * 0.3, 0, 0)), v(0.72, 0.11, 0.3), 'dark', rot)
      lum.block(tip.clone().add(v(s * 0.32, -0.062, 0)), v(0.56, 0.014, 0.22), 'led', rot)
    } else {
      // dekorativ: S-simon jingalak kronshteyn + fonar
      const c = new THREE.CatmullRomCurve3([
        v(0, H - 0.9, 0),
        v(s * 0.15, H - 0.35, 0),
        v(s * reach * 0.5, H + 0.05, 0),
        v(s * reach * 0.9, H - 0.05, 0),
        v(s * reach, H - 0.25, 0),
      ])
      curveTube(bracket, c, 0.026)
      const ring = new THREE.Matrix4().compose(v(s * reach * 0.35, H - 0.45, 0), new THREE.Quaternion(), v(1, 1, 1))
      bracket.geo((lod) => new THREE.TorusGeometry(0.16, 0.014, 8, lod === 'high' ? 32 : 14), ring, 'steel', [], new THREE.Box3(v(s * reach * 0.35 - 0.17, H - 0.62, -0.02), v(s * reach * 0.35 + 0.17, H - 0.28, 0.02)))
      const tip = v(s * reach, H - 0.3, 0)
      const lantern = (y: number) => tip.clone().add(v(0, y, 0))
      lum.geo((lod) => new THREE.ConeGeometry(0.2, 0.18, lod === 'high' ? 24 : 10), new THREE.Matrix4().makeTranslation(tip.x, tip.y - 0.12, 0), 'dark', [], new THREE.Box3(v(tip.x - 0.2, tip.y - 0.21, -0.2), v(tip.x + 0.2, tip.y - 0.03, 0.2)))
      lum.member('tube', lantern(-0.62), lantern(-0.21), 0.3, 0.3, 'glass')
      lum.member('tube', lantern(-0.55), lantern(-0.28), 0.1, 0.1, 'led')
      lum.member('tube', lantern(-0.68), lantern(-0.61), 0.24, 0.24, 'dark')
      lum.sphere(lantern(0.02), 0.04, 'dark')
    }
  }
  const dims: DimLine[] = [
    { key: 'H', value: H, a: v(-0.9 - (arms === 2 ? reach : 0), 0, 0), b: v(-0.9 - (arms === 2 ? reach : 0), H, 0), side: v(-1, 0, 0) },
  ]
  if (variant !== 'park') dims.push({ key: 'B', value: reach, a: v(0, H + 0.9, 0), b: v(reach, H + 0.9, 0), side: v(0, 1, 0) })
  return finalizeSpec([fnd, shaft, bracket, lum].map((x) => x.done()), dims, { H, B: reach })
}

/* ------------------------------------- High-mast ------------------------------------- */
export function highMast(p: P<'highMast'>): ModelSpec {
  const { H, lamps } = p
  const k = H * 0.09
  const n = 3
  const rBot = 0.3 + H * 0.0045
  const rTop = 0.13
  const plate = rBot * 2 + 0.4
  const fnd = new PartBuilder('foundation', 'foundation', v(0, -k * 0.8, 0))
  fnd.block(v(0, 0.2, 0), v(plate + 0.8, 0.4, plate + 0.8), 'concrete')
  fnd.block(v(0, 0.43, 0), v(plate, 0.05, plate))
  boltCircle(fnd, v(0, 0.45, 0), rBot + 0.13, 12, 0.18, 0.04)
  const y0 = 0.45
  const crownY = H - 0.6
  const secs: PartBuilder[] = []
  for (let i = 0; i < n; i++) {
    const a = y0 + ((crownY - y0) * i) / n - (i ? 0.5 : 0)
    const b = y0 + ((crownY - y0) * (i + 1)) / n
    const ra = lerp(rBot, rTop, (a - y0) / (crownY - y0))
    const rb = lerp(rBot, rTop, (b - y0) / (crownY - y0))
    const s = new PartBuilder(`section-${i + 1}`, 'mastSection', v(0, k * (i * 1.1), 0), String(i + 1))
    taperedShaft(s, Math.max(a, y0), b, ra * (i ? 1.04 : 1), rb, { high: 16, low: 12 })
    if (i === 0) s.block(v(rBot * 0.97, y0 + 1.0, 0), v(0.04, 0.9, 0.32), 'dark')
    secs.push(s)
  }
  const crown = new PartBuilder('crown', 'crown', v(0, k * 3.2, 0))
  const rc = 1.0 + H * 0.022
  crown.geo((lod) => new THREE.TorusGeometry(rc, 0.07, 8, lod === 'high' ? 48 : 20).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(0, crownY, 0), 'steel', [[v(-rc, crownY), v(rc, crownY)]], new THREE.Box3(v(-rc, crownY - 0.1, -rc), v(rc, crownY + 0.1, rc)))
  crown.member('tube', v(0, crownY - 0.2, 0), v(0, H, 0), rTop * 2.6, rTop * 2.6, 'dark')
  crown.tube(v(0, H, 0), v(0, H + 1.6, 0), 0.03)
  for (let i = 0; i < lamps; i++) {
    const a = (i / lamps) * Math.PI * 2
    const c = v(Math.cos(a) * rc, crownY, Math.sin(a) * rc)
    if (i % 2 === 0) crown.tube(v(0, crownY + 0.3, 0), c, 0.05)
    const out = v(Math.cos(a), 0, Math.sin(a))
    const rot = new THREE.Euler(0, -a, -0.35)
    crown.block(c.clone().add(out.clone().multiplyScalar(0.28)).add(v(0, -0.12, 0)), v(0.55, 0.12, 0.42), 'dark', rot)
    crown.block(c.clone().add(out.clone().multiplyScalar(0.3)).add(v(0, -0.19, 0)), v(0.42, 0.015, 0.32), 'led', rot)
  }
  const dims: DimLine[] = [
    { key: 'H', value: H, a: v(-rc - 1.4, 0, 0), b: v(-rc - 1.4, H, 0), side: v(-1, 0, 0) },
    { key: 'L', value: plate, a: v(-plate / 2, 0, 0), b: v(plate / 2, 0, 0), side: v(0, -1, 0) },
  ]
  return finalizeSpec([fnd, ...secs, crown].map((x) => x.done()), dims, { H, L: plate })
}

/* ------------------------------------- Svetofor / belgi portali ------------------------------------- */
export function trafficGantry(p: P<'trafficGantry'>): ModelSpec {
  const { span: S, H, mode } = p
  const k = S * 0.08
  const fnd = new PartBuilder('foundation', 'foundation', v(0, -k * 0.8, 0))
  const cols = [-1, 1].map((s) => {
    const c = new PartBuilder(s < 0 ? 'column-l' : 'column-r', 'column', v(s * k, 0, 0), s < 0 ? 'L' : 'R')
    const x = (s * S) / 2
    fnd.block(v(x, 0.2, 0), v(1.2, 0.4, 1.2), 'concrete')
    fnd.block(v(x, 0.42, 0), v(0.7, 0.04, 0.7))
    boltCircle(fnd, v(x, 0.44, 0), 0.27, 8, 0.16, 0.036)
    taperedShaft(c, 0.44, H, 0.2, 0.17, { high: 28, low: 12 }, 'steel', x)
    c.block(v(x, H - 0.6, 0), v(0.5, 1.3, 1.1))
    return c
  })
  const beam = new PartBuilder('beam', 'rigel', v(0, k * 1.1, 0))
  const yb0 = H - 1.2
  const yb1 = H
  const dz = 0.5
  const x0 = -S / 2 - 0.3
  const x1 = S / 2 + 0.3
  for (const y of [yb0, yb1]) for (const z of [-dz, dz]) beam.tube(v(x0, y, z), v(x1, y, z), 0.12)
  const n = Math.round((x1 - x0) / 1.2)
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n)
    const xn = lerp(x0, x1, (i + 1) / n)
    for (const z of [-dz, dz]) {
      beam.tube(v(x, yb0, z), v(x, yb1, z), 0.06)
      if (i < n) beam.tube(v(x, i % 2 ? yb0 : yb1, z), v(xn, i % 2 ? yb1 : yb0, z), 0.05)
    }
    beam.tube(v(x, yb0, -dz), v(x, yb0, dz), 0.05)
    beam.tube(v(x, yb1, -dz), v(x, yb1, dz), 0.05)
  }
  const sig = new PartBuilder('signals', 'signals', v(0, -k * 0.2, k * 1.4))
  if (mode === 'svetofor') {
    for (const f of [-0.3, 0, 0.3]) {
      const x = S * f
      const yc = yb0 - 0.75
      sig.tube(v(x, yb0, dz), v(x, yc + 0.5, dz + 0.2), 0.05)
      sig.block(v(x, yc, dz + 0.25), v(0.36, 1.05, 0.26), 'dark')
      const kinds = ['signalRed', 'signalAmber', 'signalGreen'] as const
      kinds.forEach((kd, j) => {
        const y = yc + 0.32 - j * 0.32
        sig.member('tube', v(x, y, dz + 0.38), v(x, y, dz + 0.4), 0.22, 0.22, kd)
        sig.member('tube', v(x, y + 0.04, dz + 0.38), v(x, y + 0.04, dz + 0.56), 0.26, 0.26, 'dark')
      })
    }
  } else {
    const panels = S > 20 ? [-0.25, 0.22] : [0]
    for (const f of panels) {
      const x = S * f
      const w = Math.min(S * 0.38, 6)
      sig.block(v(x, yb0 + 0.6, dz + 0.3), v(w, 2.4, 0.08), 'sign')
      sig.block(v(x, yb0 + 0.6, dz + 0.345), v(w - 0.16, 2.24, 0.01), 'dark')
      sig.block(v(x, yb0 - 0.7, dz + 0.35), v(w * 0.6, 0.04, 0.12), 'led')
      for (const dx of [-w / 3, w / 3]) sig.tube(v(x + dx, yb0 - 0.2, dz), v(x + dx, yb1 + 0.6, dz), 0.06)
    }
  }
  const dims: DimLine[] = [
    { key: 'L', value: S, a: v(-S / 2, 0, 0), b: v(S / 2, 0, 0), side: v(0, -1, 0) },
    { key: 'H', value: H, a: v(-S / 2 - 1.2, 0, 0), b: v(-S / 2 - 1.2, H, 0), side: v(-1, 0, 0) },
  ]
  return finalizeSpec([fnd, ...cols, beam, sig].map((x) => x.done()), dims, { L: S, H })
}

/* ------------------------------------- Machta ------------------------------------- */
export function mast(p: P<'mast'>): ModelSpec {
  const { H, sections, diameter } = p
  const k = H * 0.09
  const fnd = new PartBuilder('foundation', 'foundation', v(0, -k * 0.8, 0))
  const r0 = diameter / 2
  const y0 = padFoundation(fnd, diameter + 0.25, diameter + 0.8, H > 15 ? 8 : 4, H > 6 ? 6 : 0, r0)
  const secs: PartBuilder[] = []
  const topY = H - (H > 8 ? 1.2 : 0.3)
  for (let i = 0; i < sections; i++) {
    const a = y0 + ((topY - y0) * i) / sections
    const b = y0 + ((topY - y0) * (i + 1)) / sections
    const ra = r0 * (1 - 0.16 * i)
    const rb = r0 * (1 - 0.16 * i) * 0.96
    const s = new PartBuilder(`section-${i + 1}`, 'mastSection', v(0, k * i * 1.1, 0), String(i + 1))
    taperedShaft(s, a, b, ra, rb, { high: 28, low: 12 })
    if (i > 0) {
      // flanes ulanish
      s.member('tube', v(0, a - 0.015, 0), v(0, a + 0.015, 0), ra * 2 + 0.12, ra * 2 + 0.12)
      boltCircle(s, v(0, a + 0.01, 0), ra + 0.035, 8, 0.05, 0.022)
    }
    // ko'tarilish qoziqlari
    if (H > 8)
      for (let y = a + 0.6; y < b - 0.2; y += 0.38) {
        const side = Math.round((y - a) / 0.38) % 2 ? 1 : -1
        s.tube(v(0, y, side * ra * 0.9), v(0, y, side * (ra + 0.18)), 0.022)
      }
    secs.push(s)
  }
  const top = new PartBuilder('top', 'topFitting', v(0, k * (sections * 1.1 + 0.6), 0))
  const rt = r0 * (1 - 0.16 * (sections - 1)) * 0.96
  top.member('tube', v(0, topY, 0), v(0, topY + 0.04, 0), rt * 2 + 0.06, rt * 2 + 0.06)
  if (H > 8) {
    top.tube(v(-0.6, topY + 0.5, 0), v(0.6, topY + 0.5, 0), 0.05)
    top.tube(v(0, topY, 0), v(0, H, 0), 0.04)
    for (const s of [-1, 1]) top.block(v(s * 0.6, topY + 0.3, 0), v(0.08, 0.5, 0.08), 'dark')
  } else top.sphere(v(0, topY + 0.12, 0), rt * 0.9, 'dark')
  const dims: DimLine[] = [
    { key: 'H', value: H, a: v(-diameter - 0.9, 0, 0), b: v(-diameter - 0.9, H, 0), side: v(-1, 0, 0) },
    { key: 'D', value: diameter, a: v(-r0, y0 + 0.4, 0), b: v(r0, y0 + 0.4, 0), side: v(0, -1, 0) },
  ]
  return finalizeSpec([fnd, ...secs, top].map((x) => x.done()), dims, { H, D: diameter })
}
