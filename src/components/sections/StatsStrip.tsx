import { useTranslation } from 'react-i18next'
import { companyStats } from '@/data/products'
import { voltageClasses } from '@/data/categories'
import { CountUp, Marquee, Reveal, SectionLabel } from '@/components/ui'

/** 4 ta KPI (CountUp) + kuchlanishlar marquee */
export function StatsStrip() {
  const { t } = useTranslation()
  return (
    <section className="relative border-y border-line bg-[rgb(var(--surface-rgb)/0.6)]" aria-labelledby="stats-title">
      <div className="container-x py-16 md:py-20">
        <SectionLabel>
          <span id="stats-title">{t('home.stats.label')}</span>
        </SectionLabel>
        <dl className="mt-10 grid grid-cols-2 border-t border-l border-line lg:grid-cols-4">
          {companyStats.map((s, i) => (
            <Reveal key={s.key} delay={i * 0.08} className="relative border-r border-b border-line p-6 md:p-8">
              <dt className="t-label text-[10.5px] text-muted">{t(`home.stats.${s.key}`)}</dt>
              <dd className="mt-6">
                <CountUp value={s.value} suffix={s.suffix} className={typeof s.value === 'number' ? 'font-display text-[clamp(48px,6vw,88px)] leading-none font-semibold' : 't-mono text-[clamp(14px,1.4vw,18px)] text-amber/80'} />
              </dd>
              <span className="t-mono absolute top-6 right-6 text-[10px] text-faint" aria-hidden="true">
                0{i + 1}
              </span>
            </Reveal>
          ))}
        </dl>
      </div>
      <div className="border-t border-line py-6">
        <Marquee items={voltageClasses.map((v) => `${v} ${t('common.unitKv')}`)} className="font-display text-[clamp(36px,5vw,72px)] font-semibold text-text/90 uppercase" speed={36} />
      </div>
    </section>
  )
}
