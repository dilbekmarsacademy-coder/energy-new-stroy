import { useTranslation } from 'react-i18next'
import type { Product } from '@/data/types'
import { fmtM, specRows } from '@/lib/format'
import { useLang } from '@/hooks/useLang'
import { toast } from '@/store/useToast'
import { Button } from '@/components/ui'

/** Modeldan SVG texnik chizma generatsiyasi va SVG/PNG yuklab olish */
export function useDrawing(product: Product) {
  const { t } = useTranslation()
  const { lang } = useLang()
  // Generator va chizma moduli (three.js'ga bog'liq) faqat tugma bosilganda yuklanadi
  const load = () => Promise.all([import('@/lib/three/generators'), import('@/lib/three/drawing')])
  const build = async () => {
    const [{ cachedSpec }, { buildDrawingSVG }] = await load()
    const spec = cachedSpec(product.generatorParams)
    const rows = specRows(product, t, lang)
      .filter((r) => ['voltage', 'L', 'H', 'h', 'mass', 'project', 'type'].includes(r.key) && r.value !== t('common.dash'))
      .slice(0, 6)
      .map((r) => [r.ru && lang !== 'ru' ? r.label : r.label, r.value] as [string, string])
    return buildDrawingSVG(spec, {
      company: 'ENERGY NEW STROY',
      title: `${t(`categories.${product.category}.name`)} · ${t('viewer.drawingTitle')}`.toUpperCase(),
      marking: product.marking,
      rows,
      dimLabel: (k, v) => `${k} = ${fmtM(v, lang)} ${t('common.unitM')}`,
      sheetLabel: t('viewer.drawingSheet'),
      scaleLabel: t('viewer.drawingScale'),
      dateLabel: new Date().toISOString().slice(0, 10),
      note: product.verified ? undefined : t('viewer.drawingNote'),
    })
  }
  const file = `ENS_${product.slug}_drawing`
  return {
    svg: async () => {
      const [svg, { downloadSVG }] = await Promise.all([build(), import('@/lib/three/drawing')])
      downloadSVG(svg, `${file}.svg`)
      toast({ title: t('toast.drawing'), description: `${file}.svg`, tone: 'success' })
    },
    png: async () => {
      const [svg, { downloadPNG }] = await Promise.all([build(), import('@/lib/three/drawing')])
      await downloadPNG(svg, `${file}.png`)
      toast({ title: t('toast.drawing'), description: `${file}.png`, tone: 'success' })
    },
  }
}

export function DrawingExport({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { t } = useTranslation()
  const d = useDrawing(product)
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="ghost" size={compact ? 'sm' : 'md'} iconLeft="download" onClick={() => void d.svg()}>
        {t('viewer.downloadSvg')}
      </Button>
      <Button variant="ghost" size={compact ? 'sm' : 'md'} iconLeft="download" onClick={() => void d.png()}>
        {t('viewer.downloadPng')}
      </Button>
    </div>
  )
}
