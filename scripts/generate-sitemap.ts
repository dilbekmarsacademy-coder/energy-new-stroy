/**
 * public/sitemap.xml generatsiyasi: barcha sahifalar × 3 til (uz, /ru, /en) + hreflang.
 * Ishga tushirish: `npm run sitemap` (build'dan oldin avtomatik).
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { products } from '../src/data/products'

function siteUrl() {
  if (process.env.VITE_SITE_URL) return process.env.VITE_SITE_URL
  for (const f of ['.env.local', '.env']) {
    const p = resolve(f)
    if (!existsSync(p)) continue
    const m = readFileSync(p, 'utf8').match(/^VITE_SITE_URL=(.+)$/m)
    if (m) return m[1].trim()
  }
  return 'https://energynewstroy.uz'
}

const SITE = siteUrl().replace(/\/$/, '')
const LANGS = [
  ['uz', ''],
  ['ru', '/ru'],
  ['en', '/en'],
] as const
const today = new Date().toISOString().slice(0, 10)

const pages: { path: string; priority: number; freq: string }[] = [
  { path: '/', priority: 1, freq: 'weekly' },
  { path: '/katalog', priority: 0.9, freq: 'weekly' },
  { path: '/kompaniya', priority: 0.6, freq: 'monthly' },
  { path: '/loyihalar', priority: 0.7, freq: 'monthly' },
  { path: '/aloqa', priority: 0.7, freq: 'yearly' },
  ...products.map((p) => ({ path: `/katalog/${p.category}/${p.slug}`, priority: p.verified ? 0.8 : 0.6, freq: 'monthly' })),
]

const href = (prefix: string, path: string) => SITE + (prefix + (path === '/' ? '' : path) || '/')

const urls = pages.flatMap((pg) =>
  LANGS.map(
    ([, prefix]) => `  <url>
    <loc>${href(prefix, pg.path)}</loc>
${LANGS.map(([l, pr]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${href(pr, pg.path)}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${href('', pg.path)}"/>
    <lastmod>${today}</lastmod>
    <changefreq>${pg.freq}</changefreq>
    <priority>${pg.priority.toFixed(1)}</priority>
  </url>`,
  ),
)

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`
writeFileSync(resolve('public/sitemap.xml'), xml)
writeFileSync(resolve('public/robots.txt'), `User-agent: *\nAllow: /\nDisallow: /dev/\nDisallow: /ru/dev/\nDisallow: /en/dev/\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`[sitemap] ${urls.length} ta URL → public/sitemap.xml (${SITE})`)
