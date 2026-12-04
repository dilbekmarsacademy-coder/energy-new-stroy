export type Lang = 'uz' | 'ru' | 'en'
export type L10n = Record<Lang, string>

export type Category =
  | 'metal-konstruksiyalar'
  | 'metall-kopriklar'
  | 'lep-tayanchlari'
  | 'yoritish-tayanchlari'
  | 'machtalar'

export type VoltageClass = 35 | 110 | 220 | 330 | 500 | 750 | null

export type TowerVariant = 'oraliq' | 'anker-burchak' | 'otish' | 'portal' | 'erkin' | 'uch-ustunli'

export type ProductType =
  | TowerVariant
  | 'kolonna'
  | 'balka'
  | 'progon'
  | 'ferma'
  | 'ploshadka'
  | 'zinapoya'
  | 'kompleks'
  | 'ferma-koprik'
  | 'arka-koprik'
  | 'magistral'
  | 'dekorativ'
  | 'park'
  | 'high-mast'
  | 'svetofor-portal'
  | 'belgi-portal'
  | 'mast'

export type Lod = 'high' | 'low'

export type GeneratorParams =
  | {
      kind: 'latticeTower'
      voltage: Exclude<VoltageClass, null>
      circuits: 1 | 2
      variant: TowerVariant
      H: number
      h: number
      L: number
      traverseLengths: number[]
    }
  | { kind: 'iBeam'; length: number; height: number; width: number }
  | { kind: 'channel'; length: number; height: number; width: number }
  | { kind: 'column'; height: number; size: number; section: 'I' | 'tube' }
  | { kind: 'spaceTruss'; span: number; height: number; width: number }
  | { kind: 'platform'; width: number; depth: number; height: number; withStairs: boolean }
  | { kind: 'stairs'; height: number; width: number }
  | { kind: 'complexStructure'; span: number; height: number; length: number }
  | { kind: 'pedestrianBridge'; span: number; width: number; style: 'truss' | 'arch'; clearance: number }
  | { kind: 'lightPole'; H: number; variant: 'magistral' | 'dekorativ' | 'park'; arms: 1 | 2; reach: number }
  | { kind: 'highMast'; H: number; lamps: number }
  | { kind: 'trafficGantry'; span: number; H: number; mode: 'svetofor' | 'belgi' }
  | { kind: 'mast'; H: number; sections: number; diameter: number }

export interface HeightVariant {
  value: number
  region: string
}

export interface Product {
  id: string
  slug: string
  category: Category
  marking: string
  voltageClass: VoltageClass
  circuits: 1 | 2 | null
  type: ProductType
  /** Район по гололёду */
  icingRegion: string | null
  /** Ветровой район */
  windRegion: string | null
  /** Марка провода */
  conductors: string[]
  /** Размер в осях фундамента L, m (boshqa toifalarda — asosiy gabarit/oraliq) */
  baseSizeL: number | null
  /** Высота опоры H, m */
  heightH: number | null
  /** Высота до нижней траверсы h, m */
  heightToLowerTraverseH: number | null
  hVariants?: HeightVariant[]
  /** Масса опоры с цинком, kg */
  massWithZincKg: number | null
  /** Номер типового проекта */
  typicalProject: string | null
  traverseLengths: number[]
  /** Примечание */
  note: L10n | null
  generatorParams: GeneratorParams
  verified: boolean
}
