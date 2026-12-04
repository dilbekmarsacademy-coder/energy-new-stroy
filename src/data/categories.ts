import type { Category } from './types'

export interface CategoryMeta {
  slug: Category
  index: string
  /** 3D preview uchun namuna mahsulot */
  previewSlug: string
  /** kartalarda / mega-menyuda ko'rsatiladigan qisqa texnik yorliq */
  spec: string
}

export const categories: CategoryMeta[] = [
  { slug: 'metal-konstruksiyalar', index: '01', previewSlug: 'ferma-fs24', spec: 'KOLONNA · BALKA · FERMA' },
  { slug: 'metall-kopriklar', index: '02', previewSlug: 'koprik-pkf18', spec: 'L = 12–42 M' },
  { slug: 'lep-tayanchlari', index: '03', previewSlug: 'p35-1', spec: '35–750 KV' },
  { slug: 'yoritish-tayanchlari', index: '04', previewSlug: 'magistral-ogk10', spec: 'H = 4–40 M' },
  { slug: 'machtalar', index: '05', previewSlug: 'macha-mt25', spec: 'H = 3–40 M' },
]

export const categoryBySlug = (s: string) => categories.find((c) => c.slug === s)

export const voltageClasses = [35, 110, 220, 330, 500, 750] as const

/** VoltageExplorer uchun har kV sinfi bo'yicha tipik parametrlar (DEMO, ma'lumotnoma uchun) */
export const voltageTypical: Record<
  (typeof voltageClasses)[number],
  { slug: string; H: number; L: number; mass: number }
> = {
  35: { slug: 'p35-1', H: 19.0, L: 1.8, mass: 1560 },
  110: { slug: 'ps110-5', H: 26.0, L: 2.0, mass: 3080 },
  220: { slug: 'p220-1', H: 32.0, L: 3.2, mass: 7400 },
  330: { slug: 'p330-3', H: 34.0, L: 4.0, mass: 10200 },
  500: { slug: 'pb4', H: 39.0, L: 8.0, mass: 17800 },
  750: { slug: 'pb750-2', H: 46.0, L: 11.5, mass: 26400 },
}
