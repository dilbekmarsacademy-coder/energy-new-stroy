import type { GeneratorParams, Lod } from '@/data/types'
import { buildModel, type BuiltModel, type ModelSpec } from '../builder'
import type { MaterialSet } from '../materials'
import { latticeTower } from './latticeTower'
import { channel, column, complexStructure, iBeam, platform, spaceTruss, stairs } from './structural'
import { pedestrianBridge } from './bridge'
import { highMast, lightPole, mast, trafficGantry } from './lighting'

export { DISCS, discsFor } from '../insulators'

/** Parametrlar → sof spetsifikatsiya (geometriya yaratilmaydi; chizma va eskizlar uchun yengil). */
export function generateSpec(p: GeneratorParams): ModelSpec {
  switch (p.kind) {
    case 'latticeTower':
      return latticeTower(p)
    case 'iBeam':
      return iBeam(p)
    case 'channel':
      return channel(p)
    case 'column':
      return column(p)
    case 'spaceTruss':
      return spaceTruss(p)
    case 'platform':
      return platform(p)
    case 'stairs':
      return stairs(p)
    case 'complexStructure':
      return complexStructure(p)
    case 'pedestrianBridge':
      return pedestrianBridge(p)
    case 'lightPole':
      return lightPole(p)
    case 'highMast':
      return highMast(p)
    case 'trafficGantry':
      return trafficGantry(p)
    case 'mast':
      return mast(p)
  }
}

/** Generator: `{ group, parts, dimensions }` (+ dims, bounds, stats, dispose) qaytaradi. */
export function generate(p: GeneratorParams, mats: MaterialSet, lod: Lod = 'high'): BuiltModel {
  return buildModel(generateSpec(p), mats, lod)
}

const specCache = new Map<string, ModelSpec>()
/** Bir xil parametrlar uchun spetsifikatsiyani keshlash (eskizlar, chizmalar) */
export function cachedSpec(p: GeneratorParams): ModelSpec {
  const key = JSON.stringify(p)
  let s = specCache.get(key)
  if (!s) {
    s = generateSpec(p)
    specCache.set(key, s)
  }
  return s
}
