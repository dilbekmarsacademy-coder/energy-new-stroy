import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { lockScroll } from '@/lib/scroll'
import { IconButton } from './Button'

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** 'center' — modal, 'right' — o'ngdan chiquvchi drawer, 'full' — butun ekran */
  variant?: 'center' | 'right' | 'full'
  className?: string
  closeLabel?: string
  hideTitle?: boolean
  footer?: ReactNode
}

/** Fokus tuzog'i, Esc, scroll blok va ekran o'quvchi uchun role=dialog */
export function Modal({ open, onClose, title, children, variant = 'center', className, closeLabel = 'Close', hideTitle, footer }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const prevFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    prevFocus.current = document.activeElement as HTMLElement
    lockScroll(true)
    const t = setTimeout(() => {
      const first = panel.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panel.current?.querySelector<HTMLElement>(FOCUSABLE)
      first?.focus()
    }, 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
      if (e.key === 'Tab' && panel.current) {
        const els = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((x) => x.offsetParent !== null)
        if (!els.length) return
        const first = els[0]
        const last = els[els.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      lockScroll(false)
      prevFocus.current?.focus?.()
    }
  }, [open, onClose])

  const ease = [0.22, 1, 0.36, 1] as const
  const panelAnim =
    variant === 'right'
      ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } }
      : variant === 'full'
        ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
        : { initial: { opacity: 0, y: 24, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 12, scale: 0.99 } }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90]" data-lenis-prevent>
          <motion.div
            className="absolute inset-0 bg-[var(--c-backdrop)] backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            {...panelAnim}
            transition={{ duration: 0.6, ease }}
            className={clsx(
              'absolute flex flex-col border-line bg-surface shadow-[0_40px_120px_rgba(0,0,0,0.6)]',
              variant === 'center' && 'top-1/2 left-1/2 max-h-[88dvh] w-[min(1100px,calc(100vw-24px))] -translate-x-1/2 -translate-y-1/2 rounded-[4px] border',
              variant === 'right' && 'top-0 right-0 bottom-0 w-[min(520px,100vw)] border-l',
              variant === 'full' && 'inset-0',
              className,
            )}
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 md:px-7">
              <h2 className={clsx('t-label text-text', hideTitle && 'sr-only')}>{title}</h2>
              <IconButton icon="close" label={closeLabel} onClick={onClose} size={36} />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
            {footer && <div className="border-t border-line px-5 py-4 md:px-7">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
