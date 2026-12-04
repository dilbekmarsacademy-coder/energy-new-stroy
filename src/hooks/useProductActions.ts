import { useTranslation } from 'react-i18next'
import { useRequestList } from '@/store/useRequestList'
import { useCompare } from '@/store/useCompare'
import { useUI } from '@/store/useUI'
import { toast } from '@/store/useToast'
import { productBySlug } from '@/data/products'

/** "So'rovga qo'shish" va "Taqqoslash" amallari (toast bilan) */
export function useProductActions(slug: string) {
  const { t } = useTranslation()
  const inRequest = useRequestList((s) => s.items.some((i) => i.slug === slug))
  const add = useRequestList((s) => s.add)
  const remove = useRequestList((s) => s.remove)
  const inCompare = useCompare((s) => s.slugs.includes(slug))
  const toggleCmp = useCompare((s) => s.toggle)
  const compareCount = useCompare((s) => s.slugs.length)
  const setCompareOpen = useUI((s) => s.setCompareOpen)
  const marking = productBySlug(slug)?.marking ?? slug
  return {
    inRequest,
    inCompare,
    toggleRequest: () => {
      if (inRequest) {
        remove(slug)
        toast({ title: t('toast.removed'), description: marking })
      } else {
        add(slug)
        toast({ title: t('toast.added'), description: marking, tone: 'success' })
      }
    },
    toggleCompare: () => {
      const r = toggleCmp(slug)
      if (r === 'full') toast({ title: t('toast.compareFull'), tone: 'error' })
      else toast({ title: t(r === 'added' ? 'toast.compareAdded' : 'toast.compareRemoved'), description: marking, tone: r === 'added' ? 'success' : 'info' })
      if (r === 'added' && compareCount + 1 >= 2) setCompareOpen(false)
    },
  }
}
