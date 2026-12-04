import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { useCompare } from '@/store/useCompare'
import { useUI } from '@/store/useUI'
import { productBySlug } from '@/data/products'
import { paths } from '@/lib/routes'
import { specRows } from '@/lib/format'
import { useLang } from '@/hooks/useLang'
import { Icon, IconButton, Modal } from '@/components/ui'
import { LazyBlueprintSketch as BlueprintSketch } from '@/components/three/lazy'

/** Taqqoslash modali: 3 modelgacha, farqlar amber bilan */
export function CompareModal() {
  const { t } = useTranslation()
  const { lang, to } = useLang()
  const open = useUI((s) => s.compareOpen)
  const setOpen = useUI((s) => s.setCompareOpen)
  const { slugs, remove } = useCompare()
  const list = slugs.map(productBySlug).filter((p): p is NonNullable<typeof p> => !!p)
  const rowsBy = list.map((p) => specRows(p, t, lang))
  const keys = Array.from(new Set(rowsBy.flatMap((r) => r.map((x) => x.key))))
  return (
    <Modal open={open} onClose={() => setOpen(false)} title={t('compare.title')} closeLabel={t('common.close')}>
      {list.length === 0 ? (
        <p className="px-7 py-12 text-center text-muted">{t('compare.empty')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed border-collapse text-left">
            <caption className="t-label caption-bottom px-7 py-4 text-left text-[10px] text-muted">{t('compare.diffHint')}</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="t-label w-[220px] px-7 py-4 align-bottom text-[10px] font-normal text-muted">{t('compare.parameter')}</th>
                {list.map((p) => (
                  <th key={p.slug} scope="col" className="px-4 py-4 align-bottom font-normal">
                    <div className="bg-blueprint mb-3 h-28 rounded-[2px] border border-line p-2">
                      <BlueprintSketch params={p.generatorParams} />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <Link to={to(paths.product(p.category, p.slug))} onClick={() => setOpen(false)} className="font-display text-2xl font-semibold uppercase hover:text-amber">
                        {p.marking}
                      </Link>
                      <IconButton icon="close" label={`${t('common.remove')}: ${p.marking}`} onClick={() => remove(p.slug)} size={30} />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => {
                const cells = rowsBy.map((r) => r.find((x) => x.key === k))
                const label = cells.find(Boolean)
                const vals = cells.map((c) => c?.value ?? '—')
                const differs = list.length > 1 && new Set(vals).size > 1
                return (
                  <tr key={k} className="border-b border-line last:border-0">
                    <th scope="row" className="px-7 py-3 text-[13.5px] font-normal text-muted">
                      {label?.label}
                      {label?.ru && <span className="t-mono block text-[10px] text-subtle">{label.ru}</span>}
                    </th>
                    {vals.map((v, i) => (
                      <td key={i} className={clsx('t-mono px-4 py-3 text-[13px]', differs ? 'text-amber' : 'text-text', k === 'note' && 'font-sans text-[12.5px]')}>
                        {v}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  )
}

/** Pastki chapda suzuvchi "Taqqoslash (n)" tugmasi */
export function CompareBar() {
  const { t } = useTranslation()
  const count = useCompare((s) => s.slugs.length)
  const setOpen = useUI((s) => s.setCompareOpen)
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.button
          type="button"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setOpen(true)}
          className="glass t-label fixed bottom-4 left-4 z-[70] inline-flex h-12 items-center gap-3 rounded-[2px] border border-accent/50 px-4 text-[11px] text-text shadow-[0_10px_40px_rgba(0,0,0,0.5)] hover:border-amber hover:text-amber"
        >
          <Icon name="compare" size={17} />
          {t('compare.open', { count })}
        </motion.button>
      )}
    </AnimatePresence>
  )
}
