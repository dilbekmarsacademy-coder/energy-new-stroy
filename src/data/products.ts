import type { Category, GeneratorParams, Product, ProductType, VoltageClass } from './types'

export type { Product } from './types'

/* ------------------------------------------------------------------------------------------------
 * Mahsulotlar ma'lumoti (backend o'rniga lokal manba).
 * verified: true  — kompaniya katalogidan olingan haqiqiy qiymatlar.
 * verified: false — `// DEMO`: tipik, ishonarli namunaviy qiymatlar. Haqiqiy katalog bilan almashtiring.
 * Kelajakda: shu massiv API javobi bilan almashtiriladi (README → "Backend ulash").
 * ---------------------------------------------------------------------------------------------- */

type TowerInput = {
  marking: string
  slug: string
  voltage: Exclude<VoltageClass, null>
  circuits: 1 | 2
  type: 'oraliq' | 'anker-burchak' | 'otish' | 'portal' | 'erkin' | 'uch-ustunli'
  L: number
  H: number
  h: number
  mass: number
  icing?: string
  wind?: string
  conductors: string[]
  project?: string | null
  traverse: number[]
}

/** DEMO LEP tayanchi yaratuvchi yordamchi (verified:false) */
function demoTower(t: TowerInput): Product {
  return {
    id: t.slug,
    slug: t.slug,
    category: 'lep-tayanchlari',
    marking: t.marking,
    voltageClass: t.voltage,
    circuits: t.circuits,
    type: t.type,
    icingRegion: t.icing ?? 'I–III',
    windRegion: t.wind ?? 'I–III',
    conductors: t.conductors,
    baseSizeL: t.L,
    heightH: t.H,
    heightToLowerTraverseH: t.h,
    massWithZincKg: t.mass,
    typicalProject: t.project ?? null,
    traverseLengths: t.traverse,
    note: null,
    generatorParams: {
      kind: 'latticeTower',
      voltage: t.voltage,
      circuits: t.circuits,
      variant: t.type,
      H: t.H,
      h: t.h,
      L: t.L,
      traverseLengths: t.traverse,
    },
    verified: false,
  }
}

type ItemInput = {
  marking: string
  slug: string
  category: Category
  type: ProductType
  L: number | null
  H: number | null
  mass: number | null
  generatorParams: GeneratorParams
}

/** DEMO metall buyum yaratuvchi yordamchi (verified:false) */
function demoItem(i: ItemInput): Product {
  return {
    id: i.slug,
    slug: i.slug,
    category: i.category,
    marking: i.marking,
    voltageClass: null,
    circuits: null,
    type: i.type,
    icingRegion: null,
    windRegion: null,
    conductors: [],
    baseSizeL: i.L,
    heightH: i.H,
    heightToLowerTraverseH: null,
    massWithZincKg: i.mass,
    typicalProject: null,
    traverseLengths: [],
    note: null,
    generatorParams: i.generatorParams,
    verified: false,
  }
}

export const products: Product[] = [
  /* ============================ HAQIQIY (verified) ============================ */
  {
    id: 'p35-1',
    slug: 'p35-1',
    category: 'lep-tayanchlari',
    marking: 'П35-1',
    voltageClass: 35,
    circuits: 1,
    type: 'oraliq',
    icingRegion: 'I–IV',
    windRegion: 'III',
    conductors: ['AC-95/16', 'AC-150'],
    baseSizeL: 1.8,
    heightH: 19.0,
    heightToLowerTraverseH: 14.0,
    hVariants: [
      { value: 14.0, region: 'III–IV' },
      { value: 15.0, region: 'I–II' },
    ],
    massWithZincKg: 1560,
    typicalProject: '3078тм-Т7',
    traverseLengths: [2.0, 3.3],
    note: {
      uz: "Yuqori seksiya payvandlangan, sovuq sink bilan qoplangan. Tog'li hududlarda ham qo'llanadi.",
      ru: 'Верхняя секция сварная, покрыта холодным цинкованием. Применяется в том числе в горных районах.',
      en: 'Upper section is welded and cold-zinc coated. Also used in mountainous areas.',
    },
    generatorParams: {
      kind: 'latticeTower',
      voltage: 35,
      circuits: 1,
      variant: 'oraliq',
      H: 19.0,
      h: 14.0,
      L: 1.8,
      traverseLengths: [2.0, 3.3],
    },
    verified: true,
  },
  {
    id: 'p35-1t',
    slug: 'p35-1t',
    category: 'lep-tayanchlari',
    marking: 'П35-1Т',
    voltageClass: 35,
    circuits: 1,
    type: 'oraliq',
    icingRegion: null,
    windRegion: null,
    conductors: [],
    baseSizeL: 1.8,
    heightH: 20.9,
    heightToLowerTraverseH: 15.0,
    massWithZincKg: 1668,
    typicalProject: '3078тм-Т7',
    traverseLengths: [2.0, 3.3],
    note: null,
    generatorParams: {
      kind: 'latticeTower',
      voltage: 35,
      circuits: 1,
      variant: 'oraliq',
      H: 20.9,
      h: 15.0,
      L: 1.8,
      traverseLengths: [2.0, 3.3],
    },
    verified: true,
  },

  /* ============================ DEMO: LEP 35 kV ============================ */
  // DEMO
  demoTower({ marking: 'П35-2', slug: 'p35-2', voltage: 35, circuits: 2, type: 'oraliq', L: 2.0, H: 22.5, h: 14.5, mass: 2350, conductors: ['AC-95/16', 'AC-120/19'], traverse: [2.0, 2.4] }),
  // DEMO
  demoTower({ marking: 'У35-1', slug: 'u35-1', voltage: 35, circuits: 1, type: 'anker-burchak', L: 3.6, H: 15.5, h: 10.5, mass: 3150, conductors: ['AC-95/16', 'AC-150/24'], traverse: [2.2, 3.0] }),
  // DEMO
  demoTower({ marking: 'У35-2', slug: 'u35-2', voltage: 35, circuits: 2, type: 'anker-burchak', L: 4.2, H: 18.0, h: 10.5, mass: 4480, conductors: ['AC-120/19', 'AC-150/24'], traverse: [2.4, 2.4] }),

  /* ============================ DEMO: LEP 110 kV ============================ */
  // DEMO
  demoTower({ marking: 'ПС110-5', slug: 'ps110-5', voltage: 110, circuits: 1, type: 'oraliq', L: 2.0, H: 26.0, h: 19.0, mass: 3080, conductors: ['AC-120/19', 'AC-185/29'], traverse: [2.0, 3.5] }),
  // DEMO
  demoTower({ marking: 'ПС110-9', slug: 'ps110-9', voltage: 110, circuits: 2, type: 'oraliq', L: 2.4, H: 30.5, h: 19.5, mass: 5020, conductors: ['AC-150/24', 'AC-240/32'], traverse: [2.8, 3.5] }),
  // DEMO
  demoTower({ marking: 'У110-2', slug: 'u110-2', voltage: 110, circuits: 2, type: 'anker-burchak', L: 5.0, H: 25.5, h: 14.0, mass: 9800, conductors: ['AC-150/24', 'AC-240/32'], traverse: [3.0, 3.6] }),
  // DEMO
  demoTower({ marking: 'П110-П1', slug: 'p110-p1', voltage: 110, circuits: 1, type: 'otish', L: 6.5, H: 45.0, h: 38.0, mass: 14500, conductors: ['AC-240/56'], traverse: [3.2, 4.2] }),

  /* ============================ DEMO: LEP 220 kV ============================ */
  // DEMO
  demoTower({ marking: 'П220-1', slug: 'p220-1', voltage: 220, circuits: 1, type: 'oraliq', L: 3.2, H: 32.0, h: 24.0, mass: 7400, conductors: ['AC-300/39', 'AC-400/51'], traverse: [3.5, 5.5] }),
  // DEMO
  demoTower({ marking: 'П220-2', slug: 'p220-2', voltage: 220, circuits: 2, type: 'oraliq', L: 4.0, H: 41.5, h: 25.0, mass: 11200, conductors: ['AC-300/39', 'AC-400/51'], traverse: [4.2, 5.2] }),
  // DEMO
  demoTower({ marking: 'У220-1', slug: 'u220-1', voltage: 220, circuits: 1, type: 'anker-burchak', L: 6.2, H: 25.5, h: 17.5, mass: 14800, conductors: ['AC-300/39', 'AC-400/51'], traverse: [4.0, 6.0] }),

  /* ============================ DEMO: LEP 330 kV ============================ */
  // DEMO
  demoTower({ marking: 'П330-3', slug: 'p330-3', voltage: 330, circuits: 1, type: 'erkin', L: 4.0, H: 34.0, h: 25.0, mass: 10200, conductors: ['2×AC-300/39', '2×AC-400/51'], traverse: [7.5, 7.5] }),
  // DEMO
  demoTower({ marking: 'П330-2', slug: 'p330-2', voltage: 330, circuits: 2, type: 'oraliq', L: 5.4, H: 43.0, h: 27.0, mass: 16500, conductors: ['2×AC-300/39'], traverse: [6.0, 7.0] }),
  // DEMO
  demoTower({ marking: 'У330-1', slug: 'u330-1', voltage: 330, circuits: 1, type: 'anker-burchak', L: 7.4, H: 28.0, h: 19.0, mass: 22000, conductors: ['2×AC-400/51'], traverse: [8.0, 8.0] }),

  /* ============================ DEMO: LEP 500 kV ============================ */
  // DEMO
  demoTower({ marking: 'ПБ4', slug: 'pb4', voltage: 500, circuits: 1, type: 'erkin', L: 8.0, H: 39.0, h: 27.0, mass: 17800, conductors: ['3×AC-330/43', '3×AC-400/51'], traverse: [11.0, 11.0] }),
  // DEMO
  demoTower({ marking: 'ПП500-3', slug: 'pp500-3', voltage: 500, circuits: 1, type: 'portal', L: 12.6, H: 31.0, h: 27.0, mass: 12400, conductors: ['3×AC-400/51', '3×AC-500/64'], traverse: [10.5, 10.5] }),
  // DEMO
  demoTower({ marking: 'У500-1', slug: 'u500-1', voltage: 500, circuits: 1, type: 'anker-burchak', L: 10.0, H: 31.0, h: 22.0, mass: 32000, conductors: ['3×AC-400/51'], traverse: [12.0, 12.0] }),

  /* ============================ DEMO: LEP 750 kV ============================ */
  // DEMO
  demoTower({ marking: 'ПП750-1', slug: 'pp750-1', voltage: 750, circuits: 1, type: 'portal', L: 21.0, H: 41.0, h: 33.0, mass: 21500, conductors: ['5×AC-240/56', '4×AC-400/51'], traverse: [16.0, 16.0] }),
  // DEMO
  demoTower({ marking: 'УСК750-1', slug: 'usk750-1', voltage: 750, circuits: 1, type: 'uch-ustunli', L: 12.0, H: 37.0, h: 30.0, mass: 48000, conductors: ['5×AC-240/56'], traverse: [9.0, 9.0] }),
  // DEMO
  demoTower({ marking: 'ПБ750-2', slug: 'pb750-2', voltage: 750, circuits: 1, type: 'erkin', L: 11.5, H: 46.0, h: 33.0, mass: 26400, conductors: ['5×AC-240/56'], traverse: [16.5, 16.5] }),

  /* ===================== DEMO: METALLOKONSTRUKSIYALAR ===================== */
  // DEMO
  demoItem({ marking: 'K-1 (I 40Ш1)', slug: 'kolonna-k1', category: 'metal-konstruksiyalar', type: 'kolonna', L: 0.6, H: 7.2, mass: 820, generatorParams: { kind: 'column', height: 7.2, size: 0.4, section: 'I' } }),
  // DEMO
  demoItem({ marking: 'KT-2 (Ø426)', slug: 'kolonna-kt2', category: 'metal-konstruksiyalar', type: 'kolonna', L: 0.7, H: 9.0, mass: 1180, generatorParams: { kind: 'column', height: 9.0, size: 0.426, section: 'tube' } }),
  // DEMO
  demoItem({ marking: 'B-1 (I 45Б2)', slug: 'balka-b1', category: 'metal-konstruksiyalar', type: 'balka', L: 12.0, H: 0.45, mass: 795, generatorParams: { kind: 'iBeam', length: 12, height: 0.45, width: 0.18 } }),
  // DEMO
  demoItem({ marking: 'PR-1 ([30П)', slug: 'progon-pr1', category: 'metal-konstruksiyalar', type: 'progon', L: 6.0, H: 0.3, mass: 191, generatorParams: { kind: 'channel', length: 6, height: 0.3, width: 0.1 } }),
  // DEMO
  demoItem({ marking: 'FS-24', slug: 'ferma-fs24', category: 'metal-konstruksiyalar', type: 'ferma', L: 24.0, H: 2.4, mass: 3450, generatorParams: { kind: 'spaceTruss', span: 24, height: 2.4, width: 1.6 } }),
  // DEMO
  demoItem({ marking: 'PL-1', slug: 'ploshadka-pl1', category: 'metal-konstruksiyalar', type: 'ploshadka', L: 6.0, H: 3.6, mass: 2100, generatorParams: { kind: 'platform', width: 6, depth: 3, height: 3.6, withStairs: true } }),
  // DEMO
  demoItem({ marking: 'ZM-1', slug: 'zinapoya-zm1', category: 'metal-konstruksiyalar', type: 'zinapoya', L: 4.2, H: 3.0, mass: 640, generatorParams: { kind: 'stairs', height: 3.0, width: 1.0 } }),
  // DEMO
  demoItem({ marking: 'GS-36', slug: 'kompleks-gs36', category: 'metal-konstruksiyalar', type: 'kompleks', L: 36.0, H: 12.0, mass: 28600, generatorParams: { kind: 'complexStructure', span: 36, height: 12, length: 30 } }),

  /* ===================== DEMO: METALL KO'PRIKLAR ===================== */
  // DEMO
  demoItem({ marking: 'PKF-30', slug: 'koprik-pkf30', category: 'metall-kopriklar', type: 'ferma-koprik', L: 30.0, H: 7.6, mass: 38500, generatorParams: { kind: 'pedestrianBridge', span: 30, width: 3, style: 'truss', clearance: 5.2 } }),
  // DEMO
  demoItem({ marking: 'PKF-18', slug: 'koprik-pkf18', category: 'metall-kopriklar', type: 'ferma-koprik', L: 18.0, H: 6.8, mass: 19800, generatorParams: { kind: 'pedestrianBridge', span: 18, width: 2.5, style: 'truss', clearance: 4.5 } }),
  // DEMO
  demoItem({ marking: 'PKA-24', slug: 'koprik-pka24', category: 'metall-kopriklar', type: 'arka-koprik', L: 24.0, H: 8.4, mass: 27400, generatorParams: { kind: 'pedestrianBridge', span: 24, width: 3, style: 'arch', clearance: 5.0 } }),

  /* ===================== DEMO: YORITISH TAYANCHLARI ===================== */
  // DEMO
  demoItem({ marking: 'OGK-10', slug: 'magistral-ogk10', category: 'yoritish-tayanchlari', type: 'magistral', L: 0.4, H: 10.0, mass: 185, generatorParams: { kind: 'lightPole', H: 10, variant: 'magistral', arms: 2, reach: 1.5 } }),
  // DEMO
  demoItem({ marking: 'OGK-12', slug: 'magistral-ogk12', category: 'yoritish-tayanchlari', type: 'magistral', L: 0.45, H: 12.0, mass: 240, generatorParams: { kind: 'lightPole', H: 12, variant: 'magistral', arms: 1, reach: 2 } }),
  // DEMO
  demoItem({ marking: 'DT-6', slug: 'dekorativ-dt6', category: 'yoritish-tayanchlari', type: 'dekorativ', L: 0.35, H: 6.0, mass: 120, generatorParams: { kind: 'lightPole', H: 6, variant: 'dekorativ', arms: 2, reach: 0.8 } }),
  // DEMO
  demoItem({ marking: 'PT-4', slug: 'park-pt4', category: 'yoritish-tayanchlari', type: 'park', L: 0.3, H: 4.0, mass: 64, generatorParams: { kind: 'lightPole', H: 4, variant: 'park', arms: 1, reach: 0.4 } }),
  // DEMO
  demoItem({ marking: 'HM-30', slug: 'high-mast-hm30', category: 'yoritish-tayanchlari', type: 'high-mast', L: 1.6, H: 30.0, mass: 3900, generatorParams: { kind: 'highMast', H: 30, lamps: 8 } }),
  // DEMO
  demoItem({ marking: 'HM-40', slug: 'high-mast-hm40', category: 'yoritish-tayanchlari', type: 'high-mast', L: 2.0, H: 40.0, mass: 6200, generatorParams: { kind: 'highMast', H: 40, lamps: 12 } }),
  // DEMO
  demoItem({ marking: 'SP-18', slug: 'svetofor-portal-sp18', category: 'yoritish-tayanchlari', type: 'svetofor-portal', L: 18.0, H: 6.5, mass: 2650, generatorParams: { kind: 'trafficGantry', span: 18, H: 6.5, mode: 'svetofor' } }),
  // DEMO
  demoItem({ marking: 'BP-24', slug: 'belgi-portal-bp24', category: 'yoritish-tayanchlari', type: 'belgi-portal', L: 24.0, H: 7.0, mass: 4100, generatorParams: { kind: 'trafficGantry', span: 24, H: 7, mode: 'belgi' } }),

  /* ============================ DEMO: MACHTALAR ============================ */
  // DEMO
  demoItem({ marking: 'MT-3', slug: 'macha-mt3', category: 'machtalar', type: 'mast', L: 0.3, H: 3.0, mass: 42, generatorParams: { kind: 'mast', H: 3, sections: 1, diameter: 0.114 } }),
  // DEMO
  demoItem({ marking: 'MT-12', slug: 'macha-mt12', category: 'machtalar', type: 'mast', L: 0.5, H: 12.0, mass: 380, generatorParams: { kind: 'mast', H: 12, sections: 2, diameter: 0.273 } }),
  // DEMO
  demoItem({ marking: 'MT-25', slug: 'macha-mt25', category: 'machtalar', type: 'mast', L: 0.9, H: 25.0, mass: 1650, generatorParams: { kind: 'mast', H: 25, sections: 3, diameter: 0.426 } }),
  // DEMO
  demoItem({ marking: 'MT-40', slug: 'macha-mt40', category: 'machtalar', type: 'mast', L: 1.3, H: 40.0, mass: 4200, generatorParams: { kind: 'mast', H: 40, sections: 4, diameter: 0.63 } }),
]

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug)
export const productsByCategory = (c: Category) => products.filter((p) => p.category === c)
export const lepProducts = () => products.filter((p) => p.category === 'lep-tayanchlari')

/** O'xshash modellar: bir xil kategoriya, kuchlanish yaqinligi va marka prefiksi bo'yicha */
export function similarProducts(p: Product, n = 4): Product[] {
  const prefix = p.marking.replace(/[0-9].*$/, '')
  return products
    .filter((x) => x.id !== p.id && x.category === p.category)
    .map((x) => {
      let score = 0
      if (x.voltageClass && p.voltageClass) score += 10 - Math.abs(Math.log2(x.voltageClass / p.voltageClass)) * 3
      if (x.marking.replace(/[0-9].*$/, '') === prefix) score += 4
      if (x.type === p.type) score += 3
      if (x.circuits === p.circuits) score += 1
      return { x, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((s) => s.x)
}

/** Statistik raqamlar — haqiqiy qiymatlar bilan almashtirilishi kerak */
export const companyStats = [
  { key: 'experience', value: 'TODO_REPLACE', suffix: '' },
  { key: 'tonnage', value: 'TODO_REPLACE', suffix: '' },
  { key: 'projects', value: 'TODO_REPLACE', suffix: '' },
  { key: 'models', value: 'TODO_REPLACE', suffix: '' },
] as const
