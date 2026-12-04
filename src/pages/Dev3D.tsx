import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { productBySlug } from '@/data/products'
import { Seo } from '@/components/layout/Seo'
import { PageHeader } from '@/components/layout/PageHeader'
import { LazyProductViewer as ProductViewer } from '@/components/three/lazy'

/** VAQTINCHALIK: barcha generatorlar galereyasi (/dev/3d). Productionda noindex. */
const GALLERY = [
  'p35-1', 'u35-1', 'ps110-9', 'p110-p1', 'p220-2', 'p330-3', 'pp500-3', 'pp750-1', 'usk750-1',
  'kolonna-k1', 'kolonna-kt2', 'balka-b1', 'progon-pr1', 'ferma-fs24', 'ploshadka-pl1', 'zinapoya-zm1', 'kompleks-gs36',
  'koprik-pkf30', 'koprik-pka24', 'magistral-ogk10', 'dekorativ-dt6', 'park-pt4', 'high-mast-hm40', 'svetofor-portal-sp18', 'belgi-portal-bp24', 'macha-mt25',
]

export default function Dev3D() {
  const { t } = useTranslation()
  const [stats, setStats] = useState<Record<string, { calls: number; triangles: number; instances: number }>>({})
  return (
    <>
      <Seo title={t('meta.dev.title')} description={t('meta.dev.description')} path="/dev/3d" noindex />
      <PageHeader label="DEV / 3D" title={t('dev.title')} lead={t('dev.lead')} />
      <div className="container-x grid gap-10 lg:grid-cols-2">
        {GALLERY.map((slug) => {
          const p = productBySlug(slug)!
          const s = stats[slug]
          return (
            <section key={slug} aria-label={p.marking} data-dev-model={slug}>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="font-display text-3xl font-semibold uppercase">{p.marking}</h2>
                <span className="t-mono text-[13px] text-muted" data-stats={slug}>
                  {p.generatorParams.kind}
                  {s && ` · draw calls ${s.calls} · tris ${(s.triangles / 1000).toFixed(1)}k · inst ${s.instances}`}
                </span>
              </div>
              <ProductViewer product={p} priority={0} className="h-[520px]" onStats={(x) => setStats((o) => (o[slug]?.calls === x.calls && o[slug]?.triangles === x.triangles ? o : { ...o, [slug]: x }))} />
            </section>
          )
        })}
      </div>
    </>
  )
}
