import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import { categories } from '@/data/categories'
import { productBySlug, productsByCategory } from '@/data/products'
import { paths } from '@/lib/routes'
import { useLang } from '@/hooks/useLang'
import { useIsTouch } from '@/hooks/useMedia'
import { Icon, RevealText, SectionLabel, SpotlightCard } from '@/components/ui'
import { LazyModelViewer as ModelViewer } from '@/components/three/lazy'
import { LazyBlueprintSketch as BlueprintSketch } from '@/components/three/lazy'

/** 5 ta katta karta: oddiy to'r (gorizontal scroll yo'q — hammasi birdaniga ko'rinadi) */
export function Categories() {
  const { t } = useTranslation()
  return (
    <section className="relative" aria-labelledby="cat-title">
      <div className="flex flex-col py-20 md:py-28">
        <div className="container-x mb-10 grid gap-6 lg:mb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel>{t('home.categories.label')}</SectionLabel>
            <RevealText id="cat-title" text={t('home.categories.title')} className="t-h2 mt-5" />
          </div>
          <p className="text-muted lg:col-span-4 lg:col-start-9">{t('home.categories.lead')}</p>
        </div>
        <div className="container-x grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <CategoryCard key={c.slug} slug={c.slug} index={c.index} spec={c.spec} preview={c.previewSlug} />
          ))}
        </div>
      </div>
    </section>
  )
}

function CategoryCard({ slug, index, spec, preview }: { slug: (typeof categories)[number]['slug']; index: string; spec: string; preview: string }) {
  const { t } = useTranslation()
  const { to } = useLang()
  const touch = useIsTouch()
  const [hover, setHover] = useState(false)
  const p = productBySlug(preview)!
  const count = productsByCategory(slug).length
  return (
    <SpotlightCard
      as="article"
      className="flex h-full min-h-[420px] w-full flex-col overflow-hidden"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div className="relative aspect-[16/10] border-b border-line bg-stage">
        {touch ? (
          <div className="bg-blueprint absolute inset-0 p-[10%]">
            <BlueprintSketch params={p.generatorParams} />
          </div>
        ) : (
          <ModelViewer product={p} mode="card" hovered={hover} label={t(`categories.${slug}.name`)} rootMargin="100px" />
        )}
        <span className="t-mono pointer-events-none absolute top-5 left-5 text-[14px] text-accent">{index}</span>
        <span className="t-label pointer-events-none absolute top-5 right-5 text-[13px] text-muted">{spec}</span>
        <span className="t-mono pointer-events-none absolute bottom-4 left-5 text-[13px] text-faint">{p.marking}</span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6 md:p-7">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-[clamp(28px,2.2vw,38px)] leading-none font-semibold uppercase break-words min-w-0">{t(`categories.${slug}.name`)}</h3>
          <span className="t-mono text-[13px] text-muted">{String(count).padStart(2, '0')}</span>
        </div>
        <p className="text-[16px] text-muted">{t(`categories.${slug}.desc`)}</p>
        <Link
          to={to(`${paths.catalog}?cat=${slug}`)}
          className={clsx('mt-auto inline-flex items-center gap-2 self-start pt-2 text-[16px] font-semibold text-accent transition-colors after:absolute after:inset-0', hover ? 'text-amber' : '')}
        >
          {t('common.details')} <Icon name="arrowRight" size={15} className={clsx('transition-transform duration-500', hover && 'translate-x-1')} />
        </Link>
      </div>
    </SpotlightCard>
  )
}
