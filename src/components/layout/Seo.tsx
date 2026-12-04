import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { useLang } from '@/hooks/useLang'
import { LANGS, localePath } from '@/lib/routes'

export const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') || 'https://energynewstroy.uz'

const OG_LOCALE = { uz: 'uz_UZ', ru: 'ru_RU', en: 'en_US' } as const

interface Props {
  title: string
  description: string
  /** til prefiksisiz yo'l, masalan /katalog */
  path: string
  image?: string
  type?: 'website' | 'product' | 'article'
  jsonLd?: object | object[]
  noindex?: boolean
}

/** Har sahifa/til uchun title, description, OpenGraph, canonical, hreflang va JSON-LD */
export function Seo({ title, description, path, image = '/og-image.png', type = 'website', jsonLd, noindex }: Props) {
  const { t } = useTranslation()
  const { lang } = useLang()
  const full = `${title} — ${t('meta.titleSuffix')}`
  const canonical = SITE_URL + localePath(lang, path)
  const img = image.startsWith('http') ? image : SITE_URL + image
  const ld = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : []
  return (
    <Helmet>
      <html lang={lang} />
      <title>{full}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}
      <link rel="canonical" href={canonical} />
      {LANGS.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={SITE_URL + localePath(l, path)} />
      ))}
      <link rel="alternate" hrefLang="x-default" href={SITE_URL + localePath('uz', path)} />
      <meta property="og:type" content={type === 'product' ? 'product' : 'website'} />
      <meta property="og:site_name" content="ENERGY NEW STROY" />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={img} />
      <meta property="og:locale" content={OG_LOCALE[lang]} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={full} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
      {ld.map((o, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(o)}
        </script>
      ))}
    </Helmet>
  )
}

export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ENERGY NEW STROY',
    legalName: 'ООО «ENERGIYA NEW STROY»',
    url: SITE_URL,
    logo: SITE_URL + '/favicon.svg',
    address: { '@type': 'PostalAddress', addressCountry: 'UZ', streetAddress: 'TODO_REPLACE' },
    contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', telephone: 'TODO_REPLACE', availableLanguage: ['uz', 'ru', 'en'] }],
  }
}
