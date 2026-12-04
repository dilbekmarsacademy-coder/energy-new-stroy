import type { Category } from './types'

/** Loyihalar — PLACEHOLDER. Haqiqiy fotosuratlar va ma'lumotlar bilan almashtiring (TODO_REPLACE). */
export interface ProjectItem {
  id: string
  category: Category
  /** blueprint kadrida ko'rsatiladigan namunaviy model */
  previewSlug: string
  image: string | null // TODO_REPLACE: /images/projects/<id>.webp
  aspect: 'wide' | 'tall' | 'square'
}

export const projects: ProjectItem[] = [
  { id: 'prj-01', category: 'lep-tayanchlari', previewSlug: 'p220-2', image: null, aspect: 'tall' },
  { id: 'prj-02', category: 'metal-konstruksiyalar', previewSlug: 'kompleks-gs36', image: null, aspect: 'wide' },
  { id: 'prj-03', category: 'yoritish-tayanchlari', previewSlug: 'high-mast-hm30', image: null, aspect: 'square' },
  { id: 'prj-04', category: 'metall-kopriklar', previewSlug: 'koprik-pka24', image: null, aspect: 'wide' },
  { id: 'prj-05', category: 'lep-tayanchlari', previewSlug: 'pp500-3', image: null, aspect: 'square' },
  { id: 'prj-06', category: 'machtalar', previewSlug: 'macha-mt40', image: null, aspect: 'tall' },
  { id: 'prj-07', category: 'metal-konstruksiyalar', previewSlug: 'ploshadka-pl1', image: null, aspect: 'square' },
  { id: 'prj-08', category: 'yoritish-tayanchlari', previewSlug: 'belgi-portal-bp24', image: null, aspect: 'wide' },
  { id: 'prj-09', category: 'lep-tayanchlari', previewSlug: 'u110-2', image: null, aspect: 'square' },
]
