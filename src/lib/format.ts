import type { TFunction } from 'i18next'
import type { Lang, Product } from '@/data/types'

const locales: Record<Lang, string> = { uz: 'uz-Latn-UZ', ru: 'ru-RU', en: 'en-US' }

export function fmtNum(n: number, lang: Lang, digits?: number) {
  return new Intl.NumberFormat(locales[lang], {
    minimumFractionDigits: digits ?? 0,
    maximumFractionDigits: digits ?? 2,
  }).format(n)
}

/** Metrda o'lcham: 1 kasr xonasi (katalog uslubida "19,0") */
export const fmtM = (n: number, lang: Lang) => fmtNum(n, lang, n < 1 ? 2 : 1)

export function fmtKg(n: number, lang: Lang) {
  return fmtNum(Math.round(n), lang, 0)
}

/** Katalog jadvali formatidagi asl ruscha atamalar (rasmiy katalog bilan moslik uchun) */
export const RU_SPEC_LABELS = {
  icingRegion: 'Район по гололёду',
  windRegion: 'Ветровой район',
  conductors: 'Марка провода',
  L: 'Размер в осях фундамента L',
  H: 'Высота опоры H',
  h: 'Высота до нижней траверсы h',
  mass: 'Масса опоры с цинком',
  project: 'Номер типового проекта',
  note: 'Примечание',
} as const

export interface SpecRow {
  key: string
  label: string
  /** ruscha asl atama (uz/en tillarida izoh sifatida ko'rsatiladi) */
  ru?: string
  value: string
  raw?: number | string | null
}

/** Mahsulot parametrlarini katalog jadvali formatida tayyorlash */
export function specRows(p: Product, t: TFunction, lang: Lang): SpecRow[] {
  const dash = t('common.dash')
  const m = t('common.unitM')
  const isLep = p.category === 'lep-tayanchlari'
  const isBridge = p.category === 'metall-kopriklar'
  const isBeam = p.type === 'balka' || p.type === 'progon'
  const ru = (k: keyof typeof RU_SPEC_LABELS) => (lang === 'ru' ? undefined : RU_SPEC_LABELS[k])
  const num = (v: number | null, unit: string) => (v == null ? dash : `${fmtM(v, lang)} ${unit}`)
  const rows: SpecRow[] = []
  if (isLep) {
    rows.push(
      { key: 'voltage', label: t('spec.voltage'), value: p.voltageClass ? `${p.voltageClass} ${t('common.unitKv')}` : dash, raw: p.voltageClass },
      { key: 'circuits', label: t('spec.circuits'), value: p.circuits ? String(p.circuits) : dash, raw: p.circuits },
      { key: 'type', label: t('spec.type'), value: t(`types.${p.type}`), raw: p.type },
      { key: 'icingRegion', label: t('spec.icingRegion'), ru: ru('icingRegion'), value: p.icingRegion ?? dash, raw: p.icingRegion },
      { key: 'windRegion', label: t('spec.windRegion'), ru: ru('windRegion'), value: p.windRegion ?? dash, raw: p.windRegion },
      { key: 'conductors', label: t('spec.conductors'), ru: ru('conductors'), value: p.conductors.length ? p.conductors.join(', ') : dash, raw: p.conductors.join(',') },
      { key: 'L', label: t('spec.L'), ru: ru('L'), value: num(p.baseSizeL, m), raw: p.baseSizeL },
      { key: 'H', label: t('spec.H'), ru: ru('H'), value: num(p.heightH, m), raw: p.heightH },
      {
        key: 'h',
        label: t('spec.h'),
        ru: ru('h'),
        value: p.hVariants?.length
          ? p.hVariants.map((v) => `${fmtM(v.value, lang)} (${v.region})`).join(' / ') + ` ${m}`
          : num(p.heightToLowerTraverseH, m),
        raw: p.heightToLowerTraverseH,
      },
      { key: 'mass', label: t('spec.mass'), ru: ru('mass'), value: p.massWithZincKg == null ? dash : `${fmtKg(p.massWithZincKg, lang)} ${t('common.unitKg')}`, raw: p.massWithZincKg },
      { key: 'project', label: t('spec.project'), ru: ru('project'), value: p.typicalProject ?? dash, raw: p.typicalProject },
    )
    if (p.traverseLengths.length)
      rows.push({ key: 'traverse', label: t('spec.traverse'), value: p.traverseLengths.map((x) => fmtM(x, lang)).join(' / ') + ` ${m}`, raw: p.traverseLengths.join(',') })
    rows.push({ key: 'note', label: t('spec.note'), ru: ru('note'), value: p.note ? p.note[lang] : dash, raw: p.note?.[lang] ?? null })
  } else {
    rows.push(
      { key: 'type', label: t('spec.type'), value: t(`types.${p.type}`), raw: p.type },
      { key: 'L', label: t(isBridge ? 'spec.L_bridge' : isBeam ? 'spec.L_beam' : 'spec.L_generic'), value: num(p.baseSizeL, m), raw: p.baseSizeL },
      { key: 'H', label: t(isBridge ? 'spec.H_bridge' : isBeam ? 'spec.H_beam' : 'spec.H_generic'), value: num(p.heightH, m), raw: p.heightH },
      { key: 'mass', label: t('spec.mass_generic'), value: p.massWithZincKg == null ? dash : `${fmtKg(p.massWithZincKg, lang)} ${t('common.unitKg')}`, raw: p.massWithZincKg },
      { key: 'note', label: t('spec.note'), value: p.note ? p.note[lang] : dash, raw: p.note?.[lang] ?? null },
    )
  }
  return rows
}

/** Qisqa xulosa (kartalar, meta description) */
export function productSummary(p: Product, t: TFunction, lang: Lang) {
  const parts: string[] = [t(`types.${p.type}`)]
  if (p.voltageClass) parts.unshift(`${p.voltageClass} ${t('common.unitKv')}`)
  if (p.heightH) parts.push(`H = ${fmtM(p.heightH, lang)} ${t('common.unitM')}`)
  if (p.massWithZincKg) parts.push(`${fmtKg(p.massWithZincKg, lang)} ${t('common.unitKg')}`)
  return parts.join(' · ')
}

export function productDescription(p: Product, t: TFunction, lang: Lang) {
  if (p.category === 'lep-tayanchlari')
    return t('product.autoLep', {
      marking: p.marking,
      voltage: p.voltageClass,
      circuits: p.circuits,
      type: t(`types.${p.type}`).toLowerCase(),
    })
  return t('product.autoGeneric', {
    marking: p.marking,
    type: t(`types.${p.type}`),
    category: t(`categories.${p.category}.name`).toLowerCase(),
  }) + (p.note ? ' ' + p.note[lang] : '')
}
