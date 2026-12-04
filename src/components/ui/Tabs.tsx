import { useRef } from 'react'
import clsx from 'clsx'
import { motion } from 'framer-motion'

export interface TabItem<T extends string> {
  value: T
  label: React.ReactNode
  count?: number
}

/** Klaviatura bilan boshqariladigan tablar (role=tablist, ←/→/Home/End) */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
  className,
  layoutId = 'tab-underline',
}: {
  items: TabItem<T>[]
  value: T
  onChange: (v: T) => void
  label: string
  className?: string
  layoutId?: string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKey = (e: React.KeyboardEvent, i: number) => {
    let n: number
    if (e.key === 'ArrowRight') n = (i + 1) % items.length
    else if (e.key === 'ArrowLeft') n = (i - 1 + items.length) % items.length
    else if (e.key === 'Home') n = 0
    else if (e.key === 'End') n = items.length - 1
    else return
    e.preventDefault()
    refs.current[n]?.focus()
    onChange(items[n].value)
  }
  return (
    <div role="tablist" aria-label={label} className={clsx('no-scrollbar flex gap-1 overflow-x-auto border-b border-line', className)}>
      {items.map((it, i) => {
        const active = it.value === value
        return (
          <button
            key={it.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onKeyDown={(e) => onKey(e, i)}
            onClick={() => onChange(it.value)}
            className={clsx(
              'relative shrink-0 px-4 py-3.5 text-[16px] font-medium transition-colors duration-300',
              active ? 'font-semibold text-accent' : 'text-muted hover:text-text',
            )}
          >
            {it.label}
            {it.count != null && <span className="ml-1.5 text-[14px] text-subtle tabular-nums">({it.count})</span>}
            {active && <motion.span layoutId={layoutId} className="absolute inset-x-2 -bottom-px h-[3px] bg-accent" transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />}
          </button>
        )
      })}
    </div>
  )
}
