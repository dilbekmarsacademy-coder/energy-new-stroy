/** Kuchlanish sinfi bo'yicha izolyator girlyandasidagi disklar soni (three.js'ga bog'liq emas — UI'da ham ishlatiladi) */
export const DISCS: Record<number, number> = { 35: 4, 110: 8, 220: 14, 330: 20, 500: 26, 750: 36 }

/** Oraliq kuchlanishlar uchun (morf animatsiyasi) disk sonini interpolyatsiya qilish */
export function discsFor(voltage: number) {
  const keys = Object.keys(DISCS).map(Number)
  if (voltage <= keys[0]) return DISCS[keys[0]]
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i]
    const b = keys[i + 1]
    if (voltage <= b) return Math.round(DISCS[a] + ((DISCS[b] - DISCS[a]) * (voltage - a)) / (b - a))
  }
  return DISCS[keys[keys.length - 1]]
}
