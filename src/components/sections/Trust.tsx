import { useTranslation } from 'react-i18next'
import { Marquee, Reveal, RevealText, SectionLabel } from '@/components/ui'

export function Trust() {
  const { t } = useTranslation()
  const standards = ['GOST 9.307-89', 'GOST 23118-2019', 'ISO 9001 · TODO_REPLACE', 'GOST 27772-2015', 'ISO 1461']
  return (
    <section className="relative border-t border-line py-24 md:py-32" aria-labelledby="trust-title">
      <div className="container-x">
        <SectionLabel>{t('home.trust.label')}</SectionLabel>
        <RevealText id="trust-title" text={t('home.trust.title')} className="t-h2 mt-5" />
        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="t-label mb-5 text-[10.5px] text-muted">{t('home.trust.standards')}</p>
            <ul className="grid grid-cols-2 gap-3">
              {standards.map((s, i) => (
                <Reveal as="li" key={s} delay={i * 0.05} className="bg-blueprint flex aspect-[4/3] flex-col justify-between rounded-[2px] border border-line p-4">
                  <span className="t-mono text-[10px] text-muted">{t('home.trust.cert')} 0{i + 1}</span>
                  <span className="t-mono text-[13px] text-text">{s}</span>
                </Reveal>
              ))}
              <li className="flex aspect-[4/3] items-center justify-center rounded-[2px] border border-dashed border-line-strong p-4 text-center">
                <span className="t-label text-[10px] text-muted">TODO_REPLACE</span>
              </li>
            </ul>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="t-label mb-5 text-[10.5px] text-muted">{t('home.trust.coatingTitle')}</p>
            <div className="grid gap-4">
              {(['hot', 'paint'] as const).map((k, i) => (
                <Reveal key={k} delay={i * 0.08} className="relative overflow-hidden rounded-[4px] border border-line bg-surface p-6 md:p-8">
                  <div aria-hidden="true" className="absolute top-0 right-0 h-full w-28" style={{ background: k === 'hot' ? 'linear-gradient(135deg,#dfe5ea22,#8e98a333)' : 'linear-gradient(135deg,#13447c33,#C5C7C422)' }} />
                  <p className="t-mono text-[11px] text-accent">{k === 'hot' ? 'Zn · 80–120 µm' : 'RAL · 2K'}</p>
                  <h3 className="font-display mt-3 text-4xl leading-none font-semibold uppercase">{t(`home.trust.${k}.title`)}</h3>
                  <p className="mt-4 max-w-[52ch] text-muted">{t(`home.trust.${k}.text`)}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-16">
          <p className="t-label mb-5 text-[10.5px] text-muted">{t('home.trust.partners')}</p>
          <Marquee
            speed={50}
            separator=""
            items={Array.from({ length: 8 }, (_, i) => `${t('home.trust.partner')} ${String(i + 1).padStart(2, '0')}`)}
            className="t-label border-y border-line py-6 text-[12px] text-muted [&_span.px-6]:mx-2 [&_span.px-6]:rounded-[2px] [&_span.px-6]:border [&_span.px-6]:border-dashed [&_span.px-6]:border-line-strong [&_span.px-6]:py-4"
          />
        </div>
      </div>
    </section>
  )
}
