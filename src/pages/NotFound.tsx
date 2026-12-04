import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { paths } from '@/lib/routes'
import { useLang } from '@/hooks/useLang'
import { useReducedMotion } from '@/hooks/useMedia'
import { Seo } from '@/components/layout/Seo'
import { ButtonLink, SectionLabel } from '@/components/ui'

/** 404: tayanch qisqa animatsiya bilan qulaydi (jiddiy ohangda) */
export default function NotFound() {
  const { t } = useTranslation()
  const { to } = useLang()
  const reduced = useReducedMotion()
  const tower = 'M0 0 L-14 120 M0 0 L14 120 M-10 90 h20 M-7 60 h14 M-4 30 h8 M-30 22 h60 M-10 90 L7 60 M10 90 L-7 60 M-7 60 L4 30 M7 60 L-4 30 M-30 22 v6 M30 22 v6'
  return (
    <>
      <Seo title={t('meta.notFound.title')} description={t('meta.notFound.description')} path="/404" noindex />
      <section className="container-x grid min-h-[100svh] items-center gap-10 pt-[var(--header-h)] lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionLabel tone="amber">ERROR · {t('notFound.code')}</SectionLabel>
          <p className="font-display mt-6 text-[clamp(120px,22vw,320px)] leading-[0.8] font-bold text-outline">404</p>
          <h1 className="t-h2 mt-6">{t('notFound.title')}</h1>
          <p className="mt-5 max-w-[46ch] text-muted">{t('notFound.text')}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink to={to('/')} icon="arrowRight" magnetic>
              {t('notFound.home')}
            </ButtonLink>
            <ButtonLink to={to(paths.catalog)} variant="ghost">
              {t('notFound.catalog')}
            </ButtonLink>
          </div>
        </div>
        <div className="relative h-[420px] lg:col-span-6" aria-hidden="true">
          <svg viewBox="-160 -40 320 200" className="h-full w-full">
            <line x1="-160" x2="160" y1="120" y2="120" stroke="var(--c-accent)" strokeOpacity="0.5" strokeDasharray="6 3 1 3" />
            <motion.g
              style={{ originX: '14px', originY: '120px' }}
              initial={{ rotate: 0 }}
              animate={reduced ? { rotate: 72 } : { rotate: [0, 4, 72, 68, 72] }}
              transition={{ duration: 2.2, times: [0, 0.25, 0.75, 0.88, 1], ease: [0.55, 0, 0.75, 0.2], delay: 0.6 }}
            >
              <path d={tower} stroke="var(--c-text)" strokeWidth="1.3" fill="none" />
            </motion.g>
            <motion.path d="M-8 120 h-40 M30 120 h40" stroke="var(--c-amber)" strokeWidth="1" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: [0, 1, 0.4] }} transition={{ delay: 2.3, duration: 0.8 }} />
            {[-30, -10, 40, 70, 95].map((x, i) => (
              <motion.circle key={i} cx={x} cy={118} r={1.4} fill="var(--c-muted)" initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 0.8, 0], y: -12 - i * 2 }} transition={{ delay: 2.3 + i * 0.05, duration: 1.2 }} />
            ))}
            <text x="-150" y="-20" fill="var(--c-muted)" fontSize="7" fontFamily="JetBrains Mono, monospace" letterSpacing="1.2">
              H = 0,0 M · STATUS: COLLAPSED
            </text>
          </svg>
        </div>
      </section>
    </>
  )
}
