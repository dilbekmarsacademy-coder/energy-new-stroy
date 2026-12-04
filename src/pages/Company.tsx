import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { categories } from '@/data/categories'
import { productBySlug } from '@/data/products'
import { paths } from '@/lib/routes'
import { useLang } from '@/hooks/useLang'
import { Seo, organizationLd } from '@/components/layout/Seo'
import { PageHeader } from '@/components/layout/PageHeader'
import { DimensionDivider, Icon, Reveal, RevealText, SectionLabel, SpotlightCard } from '@/components/ui'
import { LazyModelViewer as ModelViewer } from '@/components/three/lazy'
import { LazyBlueprintSketch as BlueprintSketch } from '@/components/three/lazy'

export default function Company() {
  const { t } = useTranslation()
  const { to } = useLang()
  const caps = t('company.caps', { returnObjects: true }) as { k: string; v: string }[]
  const values = t('company.values', { returnObjects: true }) as { title: string; text: string }[]
  const scenes = ['p220-1', 'koprik-pkf18', 'high-mast-hm30']
  return (
    <>
      <Seo title={t('meta.company.title')} description={t('meta.company.description')} path="/kompaniya" jsonLd={organizationLd()} />
      <PageHeader label={t('company.label')} title={t('company.title')} />
      <div className="container-x">
        <Reveal className="grid gap-8 border-t border-line pt-12 lg:grid-cols-12">
          <p className="t-label text-[10.5px] text-muted lg:col-span-3">ENERGY NEW STROY / {t('meta.legalName')}</p>
          <p className="font-display text-[clamp(28px,3.4vw,56px)] leading-[1.02] font-medium text-text uppercase lg:col-span-9">{t('company.lead')}</p>
        </Reveal>

        {/* kichik 3D sahnalar */}
        <div className="mt-20 grid gap-4 md:grid-cols-3">
          {scenes.map((s, i) => {
            const p = productBySlug(s)!
            return (
              <Reveal key={s} delay={i * 0.08} className="relative h-[360px] overflow-hidden rounded-[4px] border border-line bg-stage">
                <ModelViewer product={p} mode="card" hovered label={p.marking} />
                <span className="t-mono pointer-events-none absolute bottom-4 left-4 text-[11px] text-muted">{p.marking}</span>
                <span className="t-mono pointer-events-none absolute top-4 left-4 text-[11px] text-accent">0{i + 1}</span>
              </Reveal>
            )
          })}
        </div>

        <section className="mt-28" aria-labelledby="caps-title">
          <SectionLabel>01</SectionLabel>
          <RevealText id="caps-title" text={t('company.capTitle')} className="t-h2 mt-5" />
          <dl className="mt-10 grid grid-cols-2 border-t border-l border-line lg:grid-cols-4">
            {caps.map((c, i) => (
              <Reveal key={i} delay={i * 0.06} className="border-r border-b border-line p-6 md:p-8">
                <dt className="t-label text-[10.5px] text-muted">{c.v}</dt>
                <dd className={c.k === 'TODO_REPLACE' ? 't-mono mt-6 text-[15px] text-amber/80' : 'font-display mt-6 text-[clamp(36px,4vw,64px)] leading-none font-semibold'}>{c.k}</dd>
              </Reveal>
            ))}
          </dl>
        </section>

        <section className="mt-28" aria-labelledby="dir-title">
          <SectionLabel>02</SectionLabel>
          <RevealText id="dir-title" text={t('company.dirTitle')} className="t-h2 mt-5" />
          <ul className="mt-10 border-t border-line">
            {categories.map((c) => {
              const p = productBySlug(c.previewSlug)!
              return (
                <li key={c.slug} className="border-b border-line">
                  <Link to={to(`${paths.catalog}?cat=${c.slug}`)} className="group/dir grid grid-cols-[56px_1fr_auto] items-center gap-6 py-6 md:grid-cols-[80px_1fr_1fr_120px]">
                    <span className="t-mono text-[12px] text-accent">{c.index}</span>
                    <span className="font-display text-[clamp(30px,3.6vw,60px)] leading-none font-semibold uppercase transition-colors group-hover/dir:text-amber">{t(`categories.${c.slug}.name`)}</span>
                    <span className="hidden text-muted md:block">{t(`categories.${c.slug}.desc`)}</span>
                    <span className="bg-blueprint hidden h-20 w-full rounded-[2px] border border-line p-2 md:block">
                      <BlueprintSketch params={p.generatorParams} />
                    </span>
                    <Icon name="arrowUpRight" className="text-muted md:hidden" />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="mt-28" aria-labelledby="val-title">
          <SectionLabel>03</SectionLabel>
          <RevealText id="val-title" text={t('company.valuesTitle')} className="t-h2 mt-5" />
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <SpotlightCard className="h-full p-7">
                  <span className="t-mono text-[11px] text-accent">0{i + 1}</span>
                  <h3 className="font-display mt-10 text-4xl leading-none font-semibold uppercase">{v.title}</h3>
                  <p className="mt-4 text-muted">{v.text}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mt-28 grid gap-12 lg:grid-cols-2" aria-label={`${t('company.teamTitle')} / ${t('company.certTitle')}`}>
          <div>
            <SectionLabel>04 / {t('company.teamTitle')}</SectionLabel>
            <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <li key={i} className="flex flex-col gap-3">
                  <div className="bg-blueprint relative grid aspect-[3/4] place-items-center rounded-[2px] border border-dashed border-line-strong">
                    <svg width="56" height="72" viewBox="0 0 56 72" fill="none" aria-hidden="true">
                      <circle cx="28" cy="22" r="13" stroke="var(--c-line-strong)" />
                      <path d="M4 72c0-15 11-24 24-24s24 9 24 24" stroke="var(--c-line-strong)" />
                    </svg>
                    <span className="t-label absolute bottom-2 left-2 text-[9px] text-muted">TODO_REPLACE</span>
                  </div>
                  <div>
                    <p className="text-[14px]">{t('company.teamMember')} {String(i + 1).padStart(2, '0')}</p>
                    <p className="t-mono text-[11px] text-muted">{t('company.teamRole')}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionLabel>05 / {t('company.certTitle')}</SectionLabel>
            <ul className="mt-8 grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="bg-blueprint flex aspect-[1/1.3] flex-col justify-between rounded-[2px] border border-line p-5">
                  <span className="t-mono text-[10px] text-muted">CERT / 0{i + 1}</span>
                  <DimensionDivider label="A4" />
                  <span className="text-[13.5px] text-text/90">{t('company.certItem')}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  )
}
