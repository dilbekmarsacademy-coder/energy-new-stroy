import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { useToast } from '@/store/useToast'
import { Icon } from './Icon'

/** Toast xabarlar (aria-live) */
export function Toaster() {
  const { toasts, dismiss } = useToast()
  return (
    <div aria-live="polite" aria-atomic="false" className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(380px,calc(100vw-32px))] flex-col gap-2">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="glass pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-[2px] border border-line px-4 py-3.5"
            role="status"
          >
            <span
              className={clsx(
                'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border',
                t.tone === 'success' && 'border-success/50 text-success',
                t.tone === 'error' && 'border-danger/50 text-danger',
                t.tone === 'info' && 'border-accent/50 text-accent',
              )}
            >
              <Icon name={t.tone === 'error' ? 'close' : t.tone === 'success' ? 'check' : 'bolt'} size={13} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] leading-snug font-medium text-text">{t.title}</p>
              {t.description && <p className="mt-0.5 text-[13px] leading-snug text-muted">{t.description}</p>}
            </div>
            <button type="button" onClick={() => dismiss(t.id)} className="text-muted hover:text-text" aria-label="×">
              <Icon name="close" size={14} />
            </button>
            <motion.span className="absolute bottom-0 left-0 h-px bg-accent" initial={{ width: '100%' }} animate={{ width: 0 }} transition={{ duration: 4.2, ease: 'linear' }} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
