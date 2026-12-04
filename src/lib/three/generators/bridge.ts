import type { GeneratorParams } from '@/data/types'
import { PartBuilder, finalizeSpec, v, clamp, type DimLine, type ModelSpec, type V3 } from '../builder'

type Params = Extract<GeneratorParams, { kind: 'pedestrianBridge' }>

/** Piyodalar ko'prigi: ferma (Warren) yoki arka, pol, to'siqlar, tayanchlar */
export function pedestrianBridge(p: Params): ModelSpec {
  const { span: S, width: W, style, clearance: C } = p
  const k = S * 0.07
  const half = W / 2
  const piers = new PartBuilder('piers', 'piers', v(0, -k, 0))
  const deck = new PartBuilder('deck', 'deck', v(0, -k * 0.35, 0))
  const cross = new PartBuilder('cross-beams', 'crossBeams', v(0, -k * 0.7, k * 0.6))
  const main = new PartBuilder('main', style === 'truss' ? 'lattice' : 'arches', v(0, k * 0.9, 0))
  const rail = new PartBuilder('railing', 'railing', v(0, k * 0.4, -k * 0.9))
  const hang = new PartBuilder('hangers', 'hangers', v(0, k * 0.4, k * 1.1))

  // tayanchlar (har uchida ikki ustun + rigel)
  for (const s of [-1, 1]) {
    const x = (s * S) / 2
    for (const z of [-half + 0.2, half - 0.2]) {
      piers.block(v(x, 0.25, z), v(0.9, 0.5, 0.9), 'concrete')
      piers.tube(v(x, 0.5, z), v(x, C - 0.45, z), 0.42)
    }
    piers.bar(v(x, C - 0.45, -half - 0.3), v(x, C - 0.45, half + 0.3), 0.45, 0.6)
  }
  // pol va ko'ndalang balkalar
  const panels = Math.max(6, Math.round(S / 2))
  const pn = S / panels
  for (let i = 0; i <= panels; i++) {
    const x = -S / 2 + i * pn
    cross.bar(v(x, C - 0.22, -half), v(x, C - 0.22, half), 0.22, 0.12)
  }
  for (const z of [-half, half]) cross.bar(v(-S / 2, C - 0.22, z), v(S / 2, C - 0.22, z), 0.3, 0.16)
  deck.block(v(0, C - 0.06, 0), v(S, 0.12, W - 0.1), 'concrete')

  const yRail = C + 1.1
  if (style === 'truss') {
    const Ht = clamp(S / 9, 2.2, 3.2)
    const yt = C + Ht
    for (const z of [-half, half]) {
      main.bar(v(-S / 2, C, z), v(S / 2, C, z), 0.22, 0.22)
      main.bar(v(-S / 2 + pn, yt, z), v(S / 2 - pn, yt, z), 0.2, 0.2)
      for (let i = 0; i < panels; i++) {
        const x0 = -S / 2 + i * pn
        const x1 = x0 + pn
        const isEnd = i === 0 || i === panels - 1
        if (isEnd) main.bar(i === 0 ? v(x0, C, z) : v(x1, C, z), i === 0 ? v(x1, yt, z) : v(x0, yt, z), 0.16, 0.16)
        else {
          main.bar(v(x0, yt, z), v(x0, C, z), 0.12, 0.12)
          main.bar(i % 2 ? v(x0, C, z) : v(x0, yt, z), i % 2 ? v(x1, yt, z) : v(x1, C, z), 0.13, 0.13)
        }
      }
    }
    // yuqori shamol bog'lovchilari
    for (let i = 1; i < panels; i++) {
      const x = -S / 2 + i * pn
      main.bar(v(x, yt, -half), v(x, yt, half), 0.1, 0.1)
      if (i < panels - 1 && i % 2) main.tube(v(x, yt, -half), v(x + pn, yt, half), 0.05)
    }
  } else {
    const R = S * 0.2
    const arc = (z: number): V3[] =>
      Array.from({ length: 25 }, (_, i) => {
        const u = i / 24
        return v(-S / 2 + S * u, C + R * (1 - Math.pow(2 * u - 1, 2)), z)
      })
    for (const z of [-half, half]) main.polyTube(arc(z), 0.38)
    for (let i = 2; i < panels - 1; i += 2) {
      const u = i / panels
      const y = C + R * (1 - Math.pow(2 * u - 1, 2))
      if (y - C > 2.6) main.tube(v(-S / 2 + S * u, y, -half), v(-S / 2 + S * u, y, half), 0.14)
    }
    for (let i = 1; i < panels; i++) {
      const u = i / panels
      const x = -S / 2 + S * u
      const y = C + R * (1 - Math.pow(2 * u - 1, 2))
      for (const z of [-half, half]) hang.tube(v(x, C, z), v(x, y, z), 0.045, 'cable')
    }
  }
  // to'siqlar (ichki tomonda)
  for (const z of [-half + 0.12, half - 0.12]) {
    rail.tube(v(-S / 2, yRail, z), v(S / 2, yRail, z), 0.05)
    rail.tube(v(-S / 2, C + 0.55, z), v(S / 2, C + 0.55, z), 0.03)
    for (let i = 0; i <= panels; i++) {
      const x = -S / 2 + i * pn
      rail.tube(v(x, C, z), v(x, yRail, z), 0.04)
    }
  }
  const top = style === 'truss' ? C + clamp(S / 9, 2.2, 3.2) : C + S * 0.2
  const dims: DimLine[] = [
    { key: 'L', value: S, a: v(-S / 2, 0, 0), b: v(S / 2, 0, 0), side: v(0, -1, 0) },
    { key: 'H', value: top, a: v(S / 2 + 1.5, 0, 0), b: v(S / 2 + 1.5, top, 0), side: v(1, 0, 0) },
    { key: 'h', value: C, a: v(-S / 2 - 1.5, 0, 0), b: v(-S / 2 - 1.5, C, 0), side: v(-1, 0, 0) },
  ]
  return finalizeSpec([piers, cross, deck, main, hang, rail].map((x) => x.done()), dims, { L: S, H: top, h: C, B: W })
}
