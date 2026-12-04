import { useTranslation } from 'react-i18next'
import { projects } from '@/data/projects'
import { paths } from '@/lib/routes'
import { useLang } from '@/hooks/useLang'
import { ButtonLink, Reveal, RevealText, SectionLabel } from '@/components/ui'
import { BlueprintFrame } from './BlueprintFrame'

export function ProjectsTeaser() {
  const { t } = useTranslation()
  const { to } = useLang()
  const list = projects.slice(0, 5)
  return (
    <section className="relative border-t border-line py-24 md:py-32" aria-labelledby="prj-title">
      <div className="container-x">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel>{t('home.projects.label')}</SectionLabel>
            <RevealText id="prj-title" text={t('home.projects.title')} className="t-h2 mt-5" />
            <p className="mt-4 text-muted">{t('home.projects.lead')}</p>
          </div>
          <ButtonLink to={to(paths.projects)} variant="ghost" icon="arrowRight">
            {t('home.projects.all')}
          </ButtonLink>
        </div>
        <div className="mt-12 grid auto-rows-[260px] gap-4 md:grid-cols-6 md:auto-rows-[220px]">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.06} className={['md:col-span-3 md:row-span-2', 'md:col-span-3', 'md:col-span-3', 'md:col-span-2', 'md:col-span-4'][i]}>
              <BlueprintFrame
                className="h-full"
                previewSlug={p.previewSlug}
                index={`${t('home.projects.frame')} ${String(i + 1).padStart(2, '0')}`}
                title={t('projectsPage.placeholder')}
                meta={`${t(`categories.${p.category}.name`)} · ${t('projectsPage.location')}`}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
