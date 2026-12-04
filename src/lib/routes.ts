import type { Lang } from '@/data/types'

export const LANGS: Lang[] = ['uz', 'ru', 'en']
export const DEFAULT_LANG: Lang = 'uz'

/** URL'dan til: /ru/..., /en/... ; prefikssiz — uz */
export function langFromPath(pathname: string): Lang {
  const seg = pathname.split('/')[1]
  return seg === 'ru' || seg === 'en' ? seg : 'uz'
}

/** Til prefiksisiz yo'l: /ru/katalog → /katalog */
export function stripLang(pathname: string): string {
  const seg = pathname.split('/')[1]
  if (seg === 'ru' || seg === 'en') return pathname.slice(3) || '/'
  return pathname || '/'
}

/** Til uchun yo'l: ('ru', '/katalog') → /ru/katalog */
export function localePath(lang: Lang, path: string): string {
  const clean = path.startsWith('/') ? path : '/' + path
  if (lang === DEFAULT_LANG) return clean
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`
}

export const paths = {
  home: '/',
  catalog: '/katalog',
  product: (category: string, slug: string) => `/katalog/${category}/${slug}`,
  company: '/kompaniya',
  projects: '/loyihalar',
  contact: '/aloqa',
  dev3d: '/dev/3d',
}
