import { useTranslation } from 'react-i18next'
import { Seo, organizationLd } from '@/components/layout/Seo'
import { PageHeader } from '@/components/layout/PageHeader'
import { Icon, SectionLabel } from '@/components/ui'
import { LeadForm } from '@/components/forms/LeadForm'

export default function Contact() {
  const { t } = useTranslation()
  const rows = [
    { icon: 'pin' as const, text: t('footer.address') },
    { icon: 'phone' as const, text: t('footer.phone') },
    { icon: 'mail' as const, text: t('footer.email') },
  ]
  return (
    <>
      <Seo title={t('meta.contact.title')} description={t('meta.contact.description')} path="/aloqa" jsonLd={organizationLd()} />
      <PageHeader label={t('contact.label')} title={t('contact.title')} lead={t('contact.lead')} />
      <div className="container-x grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <LeadForm />
        </div>
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="rounded-[4px] border border-line bg-surface p-6 md:p-8">
            <SectionLabel>{t('contact.details')}</SectionLabel>
            <ul className="mt-6 space-y-4">
              {rows.map((r) => (
                <li key={r.icon} className="flex items-start gap-3">
                  <Icon name={r.icon} className="mt-0.5 shrink-0 text-accent" />
                  <span>{r.text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 border-t border-line pt-6">
              <p className="t-label text-[13px] text-muted">{t('contact.hours')}</p>
              <p className="t-mono mt-2 text-[16px]">{t('contact.hoursValue')}</p>
            </div>
          </div>
          {/* Stilizatsiyalangan qorong'u xarita (statik placeholder) */}
          <figure className="relative aspect-[4/3] overflow-hidden rounded-[4px] border border-line bg-[#070c15]" aria-label={t('contact.map')}>
            <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <defs>
                <pattern id="mapgrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M20 0H0V20" fill="none" stroke="#111b2b" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="400" height="300" fill="url(#mapgrid)" />
              <path d="M-10 210 C80 190 120 230 210 200 S340 150 420 170" stroke="#12243f" strokeWidth="18" fill="none" />
              <path d="M60 -10 L110 320 M250 -10 L210 320 M-10 90 L420 120 M-10 250 L420 230" stroke="#1a2638" strokeWidth="6" fill="none" />
              <path d="M150 -10 L170 320 M330 -10 L300 320 M-10 40 L420 60" stroke="#141f30" strokeWidth="3" fill="none" />
              <g stroke="#1e2a3d" fill="#0b1322">
                <rect x="120" y="130" width="40" height="28" />
                <rect x="260" y="80" width="56" height="30" />
                <rect x="40" y="140" width="30" height="40" />
                <rect x="300" y="190" width="50" height="22" />
              </g>
              <circle cx="222" cy="150" r="40" fill="rgba(47,140,255,0.08)" stroke="rgba(47,140,255,0.4)" strokeDasharray="4 4" />
              <path d="M222 150 v-26" stroke="#FFB224" strokeWidth="1.5" />
              <circle cx="222" cy="150" r="5" fill="#FFB224" />
            </svg>
            <span className="absolute top-1/2 left-[55.5%] h-10 w-10 -translate-x-1/2 -translate-y-1/2 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full border border-amber/60" aria-hidden="true" />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-line bg-[rgb(var(--bg-rgb)/0.85)] px-4 py-3">
              <span className="t-label text-[13px] text-text">{t('contact.mapPin')}</span>
              <span className="t-mono text-[13px] text-muted">41.3° N · 69.2° E · TODO_REPLACE</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </>
  )
}
