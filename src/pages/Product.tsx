import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { products, productBySlug, similarProducts } from '@/data/products'
import { paths } from '@/lib/routes'
import { productDescription, productSummary } from '@/lib/format'
import { useLang } from '@/hooks/useLang'
import { useProductActions } from '@/hooks/useProductActions'
import { Seo, SITE_URL } from '@/components/layout/Seo'
import { Badge, Button, Icon, Reveal, SectionLabel } from '@/components/ui'
import { LazyProductViewer as ProductViewer } from '@/components/three/lazy'
import { SpecTable } from '@/components/three/SpecTable'
import { useDrawing } from '@/components/three/DrawingExport'
import { ProductCard } from '@/components/catalog/ProductCard'
import NotFound from './NotFound'

export default function ProductPage() {
  const { slug = '', category } = useParams()
  const p = productBySlug(slug)
  if (!p || p.category !== category) return <NotFound />
  return <ProductInner slug={p.slug} />
}

function ProductInner({ slug }: { slug: string }) {
  const { t } = useTranslation()
  const { lang, to } = useLang()
  const p = productBySlug(slug)!
  const a = useProductActions(slug)
  const drawing = useDrawing(p)
  const siblings = products.filter((x) => x.category === p.category)
  const i = siblings.findIndex((x) => x.slug === slug)
  const prev = siblings[(i - 1 + siblings.length) % siblings.length]
  const next = siblings[(i + 1) % siblings.length]
  const similar = similarProducts(p, 3)
  const catName = t(`categories.${p.category}.name`)
  const summary = productSummary(p, t, lang)
  const path = paths.product(p.category, p.slug)

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.marking,
      sku: p.slug,
      category: catName,
      description: productDescription(p, t, lang),
      brand: { '@type': 'Brand', name: 'ENERGY NEW STROY' },
      manufacturer: { '@type': 'Organization', name: 'ENERGY NEW STROY' },
      url: SITE_URL + to(path),
      additionalProperty: [
        p.heightH != null && { '@type': 'PropertyValue', name: 'H', value: p.heightH, unitCode: 'MTR' },
        p.baseSizeL != null && { '@type': 'PropertyValue', name: 'L', value: p.baseSizeL, unitCode: 'MTR' },
        p.massWithZincKg != null && { '@type': 'PropertyValue', name: 'mass', value: p.massWithZincKg, unitCode: 'KGM' },
        p.voltageClass && { '@type': 'PropertyValue', name: 'voltage', value: p.voltageClass, unitText: 'kV' },
      ].filter(Boolean),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t('nav.home'), item: SITE_URL + to('/') },
        { '@type': 'ListItem', position: 2, name: t('nav.catalog'), item: SITE_URL + to(paths.catalog) },
        { '@type': 'ListItem', position: 3, name: p.marking, item: SITE_URL + to(path) },
      ],
    },
  ]

  return (
    <>
      <Seo title={t('meta.product.title', { marking: p.marking, category: catName })} description={t('meta.product.description', { marking: p.marking, summary })} path={path} type="product" jsonLd={ld} />
      <div className="container-x pt-[calc(var(--header-h)+28px)]">
        <nav aria-label={t('product.breadcrumbs')} className="t-label flex flex-wrap items-center gap-2 text-[10.5px] text-muted">
          <Link to={to('/')} className="hover:text-text">{t('nav.home')}</Link>
          <span aria-hidden="true">/</span>
          <Link to={to(paths.catalog)} className="hover:text-text">{t('nav.catalog')}</Link>
          <span aria-hidden="true">/</span>
          <Link to={to(`${paths.catalog}?cat=${p.category}`)} className="hover:text-text">{catName}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-text">{p.marking}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-8">
            <ProductViewer product={p} className="h-[62vh] min-h-[460px] lg:h-[calc(100svh-var(--header-h)-120px)]" />
          </div>
          <aside className="lg:col-span-5 xl:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+20px)]">
              <SectionLabel>{t(`types.${p.type}`)}</SectionLabel>
              <h1 className="t-display mt-4 text-[clamp(56px,6vw,104px)]">{p.marking}</h1>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.voltageClass && <Badge tone="accent">{p.voltageClass} {t('common.unitKv')}</Badge>}
                {p.verified ? (
                  <Badge tone="success">{t('common.verifiedBadge')}</Badge>
                ) : (
                  <Badge tone="demo" title={t('common.demoHint')}>
                    {t('common.demoBadge')}
                  </Badge>
                )}
              </div>
              {!p.verified && <p className="mt-3 text-[12.5px] text-muted">{t('common.demoHint')}</p>}
              <div className="mt-6 rounded-[4px] border border-line bg-surface px-5 py-2">
                <h2 className="t-label pt-3 pb-1 text-[10px] text-muted">{t('product.specTitle')}</h2>
                <SpecTable product={p} />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Button onClick={a.toggleRequest} variant={a.inRequest ? 'ghost' : 'primary'} iconLeft={a.inRequest ? 'check' : 'plus'} magnetic className="col-span-2">
                  {a.inRequest ? t('common.inRequest') : t('common.addToRequest')}
                </Button>
                <Button onClick={a.toggleCompare} variant="ghost" iconLeft={a.inCompare ? 'check' : 'compare'}>
                  {a.inCompare ? t('common.inCompare') : t('common.compare')}
                </Button>
                <Button onClick={() => void drawing.svg()} variant="ghost" iconLeft="download" title={t('product.downloadDrawing')}>
                  {t('viewer.drawing')}
                </Button>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-24 grid gap-12 border-t border-line pt-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <SectionLabel>{t('product.description')}</SectionLabel>
            <p className="mt-6 text-[18px] leading-relaxed text-text/90">{productDescription(p, t, lang)}</p>
            <p className="mt-4 text-muted">{t('product.customNote')}</p>
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionLabel>{t('product.coatings')}</SectionLabel>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {(['hot', 'paint'] as const).map((k, i) => (
                <Reveal key={k} delay={i * 0.08} className="rounded-[4px] border border-line bg-surface p-6">
                  <span className="block h-10 w-10 rounded-[2px] border border-white/10" style={{ background: k === 'hot' ? 'linear-gradient(135deg,#e5ebf0,#8e98a3)' : 'linear-gradient(135deg,#13447C,#C5C7C4)' }} aria-hidden="true" />
                  <h3 className="font-display mt-5 text-3xl leading-none font-semibold uppercase">{t(`home.trust.${k}.title`)}</h3>
                  <p className="mt-3 text-[14.5px] text-muted">{t(`home.trust.${k}.text`)}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {similar.length > 0 && (
          <section className="mt-24 border-t border-line pt-16" aria-labelledby="similar-title">
            <SectionLabel>
              <span id="similar-title">{t('product.similar')}</span>
            </SectionLabel>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => (
                <li key={s.slug}>
                  <ProductCard product={s} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav className="mt-20 grid grid-cols-2 border-y border-line" aria-label={`${t('common.prev')} / ${t('common.next')}`}>
          <Link to={to(paths.product(prev.category, prev.slug))} className="group/pn flex flex-col gap-2 border-r border-line py-8 pr-4 transition-colors hover:bg-surface md:px-6">
            <span className="t-label flex items-center gap-2 text-[10.5px] text-muted">
              <Icon name="arrowLeft" size={14} className="transition-transform group-hover/pn:-translate-x-1" /> {t('common.prev')}
            </span>
            <span className="font-display text-3xl font-semibold uppercase md:text-5xl">{prev.marking}</span>
          </Link>
          <Link to={to(paths.product(next.category, next.slug))} className="group/pn flex flex-col items-end gap-2 py-8 pl-4 text-right transition-colors hover:bg-surface md:px-6">
            <span className="t-label flex items-center gap-2 text-[10.5px] text-muted">
              {t('common.next')} <Icon name="arrowRight" size={14} className="transition-transform group-hover/pn:translate-x-1" />
            </span>
            <span className="font-display text-3xl font-semibold uppercase md:text-5xl">{next.marking}</span>
          </Link>
        </nav>
      </div>
    </>
  )
}
