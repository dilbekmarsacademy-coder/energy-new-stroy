import { useId, useState, type ReactElement } from 'react'
import clsx from 'clsx'

/** Hover/fokusda ko'rinadigan oddiy tooltip (aria-describedby bilan) */
export function Tooltip({ content, children, side = 'top' }: { content: string; children: ReactElement; side?: 'top' | 'bottom' | 'left' }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return (
    <span
      className="relative inline-flex"
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      aria-describedby={id}
    >
      {children}
      <span
        role="tooltip"
        id={id}
        className={clsx(
          't-label pointer-events-none absolute z-50 whitespace-nowrap rounded-[2px] border border-line bg-surface-2 px-2.5 py-1.5 text-[13px] text-text shadow-lg transition-all duration-200',
          side === 'top' && 'bottom-full left-1/2 mb-2 -translate-x-1/2',
          side === 'bottom' && 'top-full left-1/2 mt-2 -translate-x-1/2',
          side === 'left' && 'right-full top-1/2 mr-2 -translate-y-1/2',
          open ? 'opacity-100' : 'translate-y-1 opacity-0',
        )}
      >
        {content}
      </span>
    </span>
  )
}
