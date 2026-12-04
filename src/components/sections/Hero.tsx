import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { productBySlug } from '@/data/products'
import { paths } from '@/lib/routes'
import { gsap, ScrollTrigger } from '@/lib/scroll'
import { useLang } from '@/hooks/useLang'
import { useReducedMotion } from '@/hooks/useMedia'
import { useUI } from '@/store/useUI'
import { ButtonLink, RevealText, SectionLabel } from '@/components/ui'
import { LazyModelViewer as ModelViewer } from '@/components/three/lazy'

const HERO_SLUG = 'ps110-9'

/** To'liq ekranli hero: 3D tayanch, scroll bilan seksiya-seksiya ajraladi (pin + scrub) */
export function Hero() {
  const { t } = useTranslation()
  const { to } = useLang()
  const reduced = useReducedMotion()
  const preloaded = useUI((s) => s.preloaderDone)
  const section = useRef<HTMLElement>(null)
  const explode = useRef({ v: 0 })
  const product = productBySlug(HERO_SLUG)!

  useLayoutEffect(() => {
    const el = section.current
    if (!el || reduced) return
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: el, start: 'top top', end: '+=170%', scrub: 0.8, pin: true, anticipatePin: 1 },
        })
        tl.to(explode.current, { v: 1, duration: 0.5 }, 0.05)
          .to('[data-hero="l1"]', { yPercent: -30, opacity: 0, duration: 0.25 }, 0.02)
          .fromTo('[data-hero="l2"]', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.2 }, 0.2)
          .to('[data-hero="l2"]', { yPercent: -40, opacity: 0, duration: 0.2 }, 0.5)
          .to(explode.current, { v: 0, duration: 0.4 }, 0.58)
          .fromTo('[data-hero="l3"]', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.2 }, 0.62)
          .to('[data-hero="scroll"]', { opacity: 0, duration: 0.1 }, 0)
          .to('[data-hero="sky"]', { opacity: 0.35, duration: 1 }, 0)
      })
      mm.add('(max-width: 767px)', () => {
        // mobil: pin yo'q, soddalashtirilgan scrub
        gsap.to(explode.current, { v: 0.6, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.5 } })
      })
    }, el)
    return () => ctx.revert()
  }, [reduced])

  useLayoutEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => clearTimeout(id)
  }, [])

  return (
    <section ref={section} className="relative h-[100svh] min-h-[640px] overflow-hidden" aria-labelledby="hero-title">
      {/* kechki osmon tumani */}
      <div data-hero="sky" aria-hidden="true" className="hero-sky absolute inset-0" />
      <div aria-hidden="true" className="bg-blueprint absolute inset-0 opacity-50 [mask-image:linear-gradient(180deg,transparent,#000_30%,#000_70%,transparent)]" />

      <div className="absolute inset-0 opacity-60 md:left-[28%] md:opacity-100">
        <ModelViewer
          product={product}
          mode="hero"
          explode={explode}
          staggered
          priority={5}
          rootMargin="0px"
          frameOffset={0}
          label={t('viewer.canvasLabel', { name: product.marking })}
          className="[&_canvas]:!touch-pan-y"
        />
      </div>

      {/* o'lcham belgisi dekor */}
      <div aria-hidden="true" className="pointer-events-none absolute top-[18%] right-[4%] bottom-[14%] hidden w-6 flex-col items-center text-line-strong xl:flex">
        <span className="h-px w-3 bg-current" />
        <span className="w-px flex-1 bg-current" />
        <span className="t-label my-3 rotate-180 text-[10px] text-muted [writing-mode:vertical-rl]">H = {product.heightH?.toFixed(1).replace('.', ',')} M · {product.marking}</span>
        <span className="w-px flex-1 bg-current" />
        <span className="h-px w-3 bg-current" />
      </div>

      {/* mobil: matn o'qilishi uchun pastki qoraytirish */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-bg via-[rgb(var(--bg-rgb)/0.78)] to-transparent md:hidden" />
      <div className="container-x pointer-events-none relative z-10 flex h-full flex-col justify-end pt-[var(--header-h)] pb-[12vh] md:justify-center md:pb-0">
        <div data-hero="l1" className="max-w-[920px]">
          <SectionLabel tone="accent">{t('home.hero.label')}</SectionLabel>
          <RevealText id="hero-title" as="h1" text={t('home.hero.title')} className="t-display mt-6 text-balance" by="words" immediate play={preloaded} delay={0.15} />
          <p className="t-label mt-8 max-w-[60ch] text-[11.5px] leading-relaxed text-muted">{t('home.hero.sub')}</p>
          <p className="mt-5 hidden max-w-[48ch] text-[17px] text-text/80 md:block">{t('home.hero.lead')}</p>
          <div className="pointer-events-auto mt-10 flex flex-wrap gap-3">
            <ButtonLink to={to(paths.catalog)} size="lg" icon="arrowRight" magnetic>
              {t('home.hero.ctaCatalog')}
            </ButtonLink>
            <ButtonLink to={to(paths.contact)} size="lg" variant="ghost" magnetic>
              {t('home.hero.ctaRequest')}
            </ButtonLink>
          </div>
        </div>
        <div data-hero="l2" className="absolute top-1/2 hidden max-w-[520px] -translate-y-1/2 opacity-0 md:block">
          <SectionLabel tone="amber">{t('home.hero.layer2Label')}</SectionLabel>
          <p className="t-h3 mt-6 text-balance">{t('home.hero.layer2')}</p>
        </div>
        <div data-hero="l3" className="absolute top-1/2 hidden max-w-[520px] -translate-y-1/2 opacity-0 md:block">
          <SectionLabel tone="amber">{t('home.hero.layer3Label')}</SectionLabel>
          <p className="t-h3 mt-6 text-balance">{t('home.hero.layer3')}</p>
        </div>
      </div>

      <div data-hero="scroll" className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex" aria-hidden="true">
        <span className="t-label text-[10px] text-muted">{t('home.hero.scroll')}</span>
        <span className="relative block h-12 w-px overflow-hidden bg-line">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_1.8s_var(--ease-out)_infinite] bg-accent" />
        </span>
      </div>
    </section>
  )
}
