import { useTranslation } from 'react-i18next'
import { DimensionDivider, RevealText, SectionLabel } from '@/components/ui'
import { LeadForm } from '@/components/forms/LeadForm'

export function FinalCTA() {
  const { t } = useTranslation()
  return (
    <section className="relative border-t border-line py-24 md:py-36" aria-labelledby="cta-title">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_20%_30%,rgba(47,140,255,0.08),transparent_70%)]" />
      <div className="container-x relative grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionLabel tone="amber">{t('home.cta.label')}</SectionLabel>
          <RevealText id="cta-title" text={t('home.cta.title')} className="t-h2 mt-6 text-balance" />
          <p className="mt-8 max-w-[46ch] text-muted">{t('home.cta.lead')}</p>
          <DimensionDivider label="TZ → KP" className="mt-12 max-w-[360px]" />
        </div>
        <div className="lg:col-span-7">
          <LeadForm />
        </div>
      </div>
    </section>
  )
}
