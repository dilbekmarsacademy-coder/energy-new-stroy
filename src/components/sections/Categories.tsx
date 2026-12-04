import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import { categories } from '@/data/categories'
import { productBySlug, productsByCategory } from '@/data/products'
import { paths } from '@/lib/routes'
import { gsap } from '@/lib/scroll'
import { useLang } from '@/hooks/useLang'
import { useIsTouch, useReducedMotion } from '@/hooks/useMedia'
import { Icon, RevealText, SectionLabel, SpotlightCard } from '@/components/ui'
import { LazyModelViewer as ModelViewer } from '@/components/three/lazy'
import { LazyBlueprintSketch as BlueprintSketch } from '@/components/three/lazy'

/** 5 ta katta interaktiv karta: desktop'da gorizontal pin qilingan scroll, mobilda vertikal */
export function Categories() {
  const { t } = useTranslation()
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const el = section.current
    const tr = track.current
    if (!el || !tr || reduced) return
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        const dist = () => tr.scrollWidth - window.innerWidth + 64
        gsap.to(tr, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: () => '+=' + dist(), scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
        })
      })
    }, el)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={section} className="relative overflow-hidden lg:h-[100svh]" aria-labelledby="cat-title">
      <div className="flex h-full flex-col justify-center py-20 lg:pt-[var(--header-h)] lg:pb-0">
        <div className="container-x mb-10 grid gap-6 lg:mb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel>{t('home.categories.label')}</SectionLabel>
            <RevealText id="cat-title" text={t('home.categories.title')} className="t-h2 mt-5" />
          </div>
          <p className="text-muted lg:col-span-4 lg:col-start-9">{t('home.categories.lead')}</p>
        </div>
        <div ref={track} className="flex flex-col gap-4 px-[var(--gutter)] lg:w-max lg:flex-row lg:gap-5">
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
      className="flex h-[clamp(420px,58vh,580px)] w-full shrink-0 flex-col overflow-hidden lg:w-[min(40vw,560px)]"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div className="relative min-h-0 flex-1 border-b border-line bg-stage">
        {touch ? (
          <div className="bg-blueprint absolute inset-0 p-[10%]">
            <BlueprintSketch params={p.generatorParams} />
          </div>
        ) : (
          <ModelViewer product={p} mode="card" hovered={hover} label={t(`categories.${slug}.name`)} rootMargin="100px" />
        )}
        <span className="t-mono pointer-events-none absolute top-5 left-5 text-[12px] text-accent">{index}</span>
        <span className="t-label pointer-events-none absolute top-5 right-5 text-[10px] text-muted">{spec}</span>
        <span className="t-mono pointer-events-none absolute bottom-4 left-5 text-[10.5px] text-faint">{p.marking}</span>
      </div>
      <div className="flex flex-col gap-3 p-6 md:p-7">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-[clamp(30px,2.6vw,42px)] leading-none font-semibold uppercase">{t(`categories.${slug}.name`)}</h3>
          <span className="t-mono text-[11px] text-muted">{String(count).padStart(2, '0')}</span>
        </div>
        <p className="line-clamp-2 text-[15px] text-muted">{t(`categories.${slug}.desc`)}</p>
        <Link
          to={to(`${paths.catalog}?cat=${slug}`)}
          className={clsx('t-label mt-2 inline-flex items-center gap-2 self-start text-[11px] transition-colors after:absolute after:inset-0', hover ? 'text-amber' : 'text-text')}
        >
          {t('common.details')} <Icon name="arrowRight" size={15} className={clsx('transition-transform duration-500', hover && 'translate-x-1')} />
        </Link>
      </div>
    </SpotlightCard>
  )
}
