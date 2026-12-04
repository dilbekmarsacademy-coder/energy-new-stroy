import { useLayoutEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { gsap, ScrollTrigger } from '@/lib/scroll'
import { useReducedMotion } from '@/hooks/useMedia'
import { Reveal, RevealText, SectionLabel } from '@/components/ui'

const ICONS = [
  // loyihalash: sirkul + chizma
  'M6 42L24 6l18 36M12 30h24M24 6v8M30 42h12M6 42h12',
  // kesish: disk arra
  'M24 36a12 12 0 1 0 0-24 12 12 0 0 0 0 24zM24 27a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM24 6v6M24 36v6M6 24h6M36 24h6M4 44h40',
  // payvandlash: elektrod + uchqun
  'M8 40L28 20M28 20l6-6 4 4-6 6zM36 34l4 2M34 38l2 4M38 30h4M4 44h40',
  // issiq sinklash: vanna + tomchilar
  'M6 22h36v16a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4zM24 4v12M18 10l6 6 6-6M14 30c4-3 8 3 12 0s8 3 12 0',
  // nazorat va yetkazish: yuk mashinasi + belgi
  'M4 14h24v20H4zM28 22h9l7 7v5H28zM12 38a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM36 38a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM10 24l4 4 8-8',
]

/** 5 qadamli vertikal timeline: chiziq scroll bilan chizilib boradi */
export function Process() {
  const { t } = useTranslation()
  const steps = t('home.process.steps', { returnObjects: true }) as { title: string; text: string }[]
  const wrap = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced || !wrap.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(line.current, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: wrap.current, start: 'top 65%', end: 'bottom 65%', scrub: 0.4 } })
      // nuqtalar: rang CSS orqali (mavzuga mos), ScrollTrigger faqat klassni almashtiradi
      gsap.utils.toArray<HTMLElement>('[data-step-dot]').forEach((d) =>
        ScrollTrigger.create({ trigger: d, start: 'top 65%', toggleClass: { targets: d, className: 'is-on' } }),
      )
    }, wrap)
    return () => ctx.revert()
  }, [reduced])
  return (
    <section className="relative border-t border-line py-24 md:py-36" aria-labelledby="proc-title">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+40px)]">
            <SectionLabel>{t('home.process.label')}</SectionLabel>
            <RevealText id="proc-title" text={t('home.process.title')} className="t-h2 mt-5" />
            <p className="t-mono mt-8 text-[11px] text-muted">GOST 9.307 · KM / KMD · QC</p>
          </div>
        </div>
        <div ref={wrap} className="relative lg:col-span-7 lg:col-start-6">
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[19px] w-px bg-line" />
          <span ref={line} aria-hidden="true" className="absolute top-2 bottom-2 left-[19px] w-px origin-top bg-accent" />
          <ol className="flex flex-col gap-14 md:gap-20">
            {steps.map((s, i) => (
              <Reveal as="li" key={i} className="relative grid grid-cols-[40px_1fr] gap-6 md:gap-10">
                <span data-step-dot className="relative z-[1] mt-2 h-[11px] w-[11px] translate-x-[14px] rotate-45 border-2 border-line-strong bg-bg transition-colors duration-300 [&.is-on]:border-amber [&.is-on]:bg-amber" aria-hidden="true" />
                <div className="grid gap-6 md:grid-cols-[72px_1fr]">
                  <svg width="56" height="56" viewBox="0 0 48 48" fill="none" stroke="var(--c-muted)" strokeWidth="1.3" strokeLinecap="square" aria-hidden="true" className="shrink-0">
                    <path d={ICONS[i]} />
                  </svg>
                  <div>
                    <p className="t-mono text-[11px] text-accent">{String(i + 1).padStart(2, '0')} / 05</p>
                    <h3 className="font-display mt-2 text-[clamp(32px,3.4vw,52px)] leading-none font-semibold uppercase">{s.title}</h3>
                    <p className="mt-4 max-w-[56ch] text-muted">{s.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
