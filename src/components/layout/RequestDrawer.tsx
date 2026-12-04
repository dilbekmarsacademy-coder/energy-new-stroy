import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { useRequestList } from '@/store/useRequestList'
import { useUI } from '@/store/useUI'
import { productBySlug } from '@/data/products'
import { paths } from '@/lib/routes'
import { productSummary } from '@/lib/format'
import { useLang } from '@/hooks/useLang'
import { Button, Icon, IconButton, Modal } from '@/components/ui'
import { LazyBlueprintSketch as BlueprintSketch } from '@/components/three/lazy'

/** So'rov ro'yxati: o'ngdan chiquvchi drawer */
export function RequestDrawer() {
  const { t } = useTranslation()
  const { lang, to } = useLang()
  const navigate = useNavigate()
  const open = useUI((s) => s.drawerOpen)
  const setOpen = useUI((s) => s.setDrawer)
  const { items, remove, setQty, clear } = useRequestList()
  const go = (path: string) => {
    setOpen(false)
    navigate(to(path))
  }
  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title={`${t('drawer.title')} · ${t('drawer.count', { count: items.length })}`}
      variant="right"
      closeLabel={t('common.close')}
      footer={
        items.length > 0 ? (
          <div className="flex flex-col gap-3">
            <Button icon="arrowRight" className="w-full" onClick={() => go(`${paths.contact}#lead-form`)}>
              {t('drawer.send')}
            </Button>
            <button type="button" onClick={clear} className="t-label self-start text-[10.5px] text-muted hover:text-danger">
              {t('common.clear')}
            </button>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center px-8 py-16 text-center">
          <div className="bg-blueprint grid h-28 w-28 place-items-center rounded-[2px] border border-dashed border-line text-muted">
            <Icon name="file" size={32} />
          </div>
          <p className="font-display mt-6 text-3xl font-semibold uppercase">{t('drawer.empty')}</p>
          <p className="mt-2 max-w-[34ch] text-muted">{t('drawer.emptyText')}</p>
          <Button variant="ghost" className="mt-6" icon="arrowRight" onClick={() => go(paths.catalog)}>
            {t('drawer.toCatalog')}
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          <AnimatePresence initial={false}>
            {items.map((it) => {
              const p = productBySlug(it.slug)
              if (!p) return null
              return (
                <motion.li key={it.slug} layout exit={{ opacity: 0, x: 40 }} className="grid grid-cols-[72px_1fr] gap-4 px-5 py-5 md:px-7">
                  <div className="bg-blueprint h-[72px] w-[72px] rounded-[2px] border border-line p-1.5">
                    <BlueprintSketch params={p.generatorParams} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-display truncate text-xl leading-tight font-semibold uppercase">{p.marking}</p>
                        <p className="t-mono mt-0.5 truncate text-[11px] text-muted">{productSummary(p, t, lang)}</p>
                      </div>
                      <IconButton icon="trash" label={`${t('common.remove')}: ${p.marking}`} onClick={() => remove(it.slug)} size={34} />
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="t-label text-[10px] text-muted">{t('drawer.qty')}</span>
                      <div className="flex items-center rounded-[2px] border border-line">
                        <button type="button" aria-label={t('drawer.decrease')} onClick={() => setQty(it.slug, it.qty - 1)} className="grid h-8 w-8 place-items-center text-muted hover:text-text">
                          <Icon name="minus" size={14} />
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={9999}
                          value={it.qty}
                          onChange={(e) => setQty(it.slug, Number(e.target.value) || 1)}
                          aria-label={`${t('drawer.qty')}: ${p.marking}`}
                          className="t-mono h-8 w-14 border-x border-line bg-transparent text-center text-[13px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button type="button" aria-label={t('drawer.increase')} onClick={() => setQty(it.slug, it.qty + 1)} className="grid h-8 w-8 place-items-center text-muted hover:text-text">
                          <Icon name="plus" size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      )}
    </Modal>
  )
}
