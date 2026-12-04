import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import uz from '@/locales/uz.json'
import type { Lang } from '@/data/types'
import { langFromPath } from './routes'

export const LANG_STORAGE_KEY = 'ens-lang'

const initial = typeof window !== 'undefined' ? langFromPath(window.location.pathname) : 'uz'

void i18n.use(initReactI18next).init({
  // uz (asosiy va fallback) bundle ichida; ru/en faqat kerak bo'lganda alohida chunk sifatida yuklanadi
  resources: { uz: { translation: uz } },
  partialBundledLanguages: true,
  lng: initial,
  fallbackLng: 'uz',
  supportedLngs: ['uz', 'ru', 'en'],
  interpolation: { escapeValue: false },
  returnNull: false,
  initAsync: false,
})

if (typeof document !== 'undefined') document.documentElement.lang = initial

const loaders: Record<Exclude<Lang, 'uz'>, () => Promise<{ default: Record<string, unknown> }>> = {
  ru: () => import('@/locales/ru.json'),
  en: () => import('@/locales/en.json'),
}

/** Til resurslari yuklanganini kafolatlaydi (ru/en — dinamik chunk) */
export async function ensureLang(l: Lang) {
  if (l === 'uz' || i18n.hasResourceBundle(l, 'translation')) return
  const mod = await loaders[l]()
  i18n.addResourceBundle(l, 'translation', mod.default, true, true)
}

/** Resurslarni yuklab, so'ng tilni almashtiradi */
export async function switchLang(l: Lang) {
  await ensureLang(l)
  if (i18n.language !== l) await i18n.changeLanguage(l)
}

export const i18nReady = ensureLang(initial).then(() => i18n.changeLanguage(initial))

export default i18n
