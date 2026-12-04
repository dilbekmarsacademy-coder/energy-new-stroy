import type { RefObject } from 'react'

/**
 * Magnit effekti (tugma kursorga qarab siljishi) ataylab o'chirilgan:
 * harakatlanuvchi tugmani nishonga olish qiyin, ayniqsa katta yoshdagi foydalanuvchilar uchun.
 * API saqlab qolingan — chaqiruvlar o'zgarmaydi.
 */
export function useMagnetic<T extends HTMLElement>(_ref: RefObject<T | null>, _strength = 0.28, _enabled = true) {}
