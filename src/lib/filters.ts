import type { Product } from '@/data/types'

const ROMAN: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7 }
export const REGIONS = ['I', 'II', 'III', 'IV', 'V'] as const

/** "I–IV" → [1,4], "III" → [3,3] */
export function parseRange(s: string | null): [number, number] | null {
  if (!s) return null
  const parts = s.split(/[–-]/).map((x) => ROMAN[x.trim()] ?? 0)
  if (!parts[0]) return null
  return [parts[0], parts[1] || parts[0]]
}

export function regionMatches(range: string | null, r: string | null) {
  if (!r) return true
  const pr = parseRange(range)
  const v = ROMAN[r]
  return !!pr && v >= pr[0] && v <= pr[1]
}

export interface LepFilter {
  v?: number | null
  c?: number | null
  t?: string | null
  ice?: string | null
  wind?: string | null
}

export function filterLep(list: Product[], f: LepFilter) {
  return list.filter(
    (p) =>
      (!f.v || p.voltageClass === f.v) &&
      (!f.c || p.circuits === f.c) &&
      (!f.t || p.type === f.t) &&
      regionMatches(p.icingRegion, f.ice ?? null) &&
      regionMatches(p.windRegion, f.wind ?? null),
  )
}
