import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import type { Category } from '@/data/types'
import { projects, type ProjectItem } from '@/data/projects'
import { categories } from '@/data/categories'
import { Seo } from '@/components/layout/Seo'
import { PageHeader } from '@/components/layout/PageHeader'
import { Modal, Tabs } from '@/components/ui'
import { BlueprintFrame } from '@/components/sections/BlueprintFrame'

export default function Projects() {
  const { t } = useTranslation()
  const [cat, setCat] = useState<Category | 'all'>('all')
  const [open, setOpen] = useState<ProjectItem | null>(null)
  const list = cat === 'all' ? projects : projects.filter((p) => p.category === cat)
  const idx = (p: ProjectItem) => projects.indexOf(p) + 1
  return (
    <>
      <Seo title={t('meta.projects.title')} description={t('meta.projects.description')} path="/loyihalar" />
      <PageHeader label={t('projectsPage.label')} title={t('projectsPage.title')} lead={t('projectsPage.lead')} />
      <div className="container-x">
        <Tabs
          label={t('projectsPage.title')}
          value={cat}
          onChange={setCat}
          layoutId="prj-tabs"
          items={[
            { value: 'all' as const, label: t('common.all'), count: projects.length },
            ...categories.map((c) => ({ value: c.slug, label: t(`categories.${c.slug}.name`), count: projects.filter((p) => p.category === c.slug).length })),
          ]}
        />
        <motion.ul layout className="mt-10 grid grid-flow-dense auto-rows-[240px] gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false}>
            {list.map((p) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className={p.aspect === 'tall' ? 'row-span-2' : p.aspect === 'wide' ? 'sm:col-span-2' : ''}
              >
                <button type="button" onClick={() => setOpen(p)} className="block h-full w-full text-left" aria-label={`${t('projectsPage.item', { n: idx(p) })} — ${t(`categories.${p.category}.name`)}`}>
                  <BlueprintFrame className="h-full" previewSlug={p.previewSlug} index={String(idx(p)).padStart(2, '0')} title={t('projectsPage.item', { n: idx(p) })} meta={t(`categories.${p.category}.name`)} image={p.image} />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open ? t('projectsPage.item', { n: idx(open) }) : ''} closeLabel={t('common.close')}>
        {open && (
          <div className="grid gap-6 p-5 md:grid-cols-[1.4fr_1fr] md:p-7">
            <BlueprintFrame className="aspect-[4/3]" previewSlug={open.previewSlug} index={String(idx(open)).padStart(2, '0')} title={t('projectsPage.placeholder')} meta={t(`categories.${open.category}.name`)} image={open.image} />
            <dl className="grid content-start gap-4">
              {[
                [t('spec.category'), t(`categories.${open.category}.name`)],
                ['—', t('projectsPage.placeholder')],
                ['—', t('projectsPage.location')],
                ['—', t('projectsPage.year')],
              ].map(([k, v], i) => (
                <div key={i} className="border-b border-line pb-3">
                  <dt className="t-label text-[13px] text-muted">{k}</dt>
                  <dd className="mt-1 text-text">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </Modal>
    </>
  )
}
