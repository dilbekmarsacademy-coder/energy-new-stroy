import { useTranslation } from 'react-i18next'
import { Seo, organizationLd } from '@/components/layout/Seo'
import { Hero } from '@/components/sections/Hero'
import { StatsStrip } from '@/components/sections/StatsStrip'
import { Categories } from '@/components/sections/Categories'
import { VoltageExplorer } from '@/components/sections/VoltageExplorer'
import { Configurator } from '@/components/sections/Configurator'
import { Process } from '@/components/sections/Process'
import { ProjectsTeaser } from '@/components/sections/ProjectsTeaser'
import { Trust } from '@/components/sections/Trust'
import { FinalCTA } from '@/components/sections/FinalCTA'

export default function Home() {
  const { t } = useTranslation()
  return (
    <>
      <Seo title={t('meta.home.title')} description={t('meta.home.description')} path="/" jsonLd={[organizationLd(), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'ENERGY NEW STROY', url: 'https://energynewstroy.uz' }]} />
      <Hero />
      <StatsStrip />
      <Categories />
      <VoltageExplorer />
      <Configurator />
      <Process />
      <ProjectsTeaser />
      <Trust />
      <FinalCTA />
    </>
  )
}
