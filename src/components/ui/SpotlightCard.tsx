import { useRef, type HTMLAttributes, type ReactNode } from 'react'
import clsx from 'clsx'

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  tilt?: boolean
  as?: 'div' | 'article' | 'li'
}

/** Kursorni kuzatuvchi nozik yorug'likli chegara (spotlight-border) + ixtiyoriy tilt */
export function SpotlightCard({ children, className, tilt = false, as: Tag = 'div', ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current
    if (!el || e.pointerType === 'touch') return
    const r = el.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    el.style.setProperty('--mx', `${x}px`)
    el.style.setProperty('--my', `${y}px`)
    if (tilt && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rx = ((y / r.height) - 0.5) * -4
      const ry = ((x / r.width) - 0.5) * 5
      el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`
    }
  }
  const onLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--mx', `-999px`)
    el.style.transform = ''
  }
  return (
    <Tag
      ref={ref as never}
      {...(rest as object)}
      onPointerMove={(e: React.PointerEvent<HTMLElement>) => {
        onMove(e)
        rest.onPointerMove?.(e as React.PointerEvent<HTMLDivElement>)
      }}
      onPointerLeave={(e: React.PointerEvent<HTMLElement>) => {
        onLeave()
        rest.onPointerLeave?.(e as React.PointerEvent<HTMLDivElement>)
      }}
      className={clsx(
        'spot group/card relative isolate rounded-[4px] border border-line bg-surface transition-[transform,border-color] duration-500 ease-[var(--ease-out)] will-change-transform',
        className,
      )}
      style={{ ['--mx' as string]: '-999px', ['--my' as string]: '-999px' }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px -z-10 rounded-[4px] opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
        style={{
          background: 'radial-gradient(420px circle at var(--mx) var(--my), rgba(47,140,255,0.45), transparent 42%)',
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          padding: 1,
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[4px] opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
        style={{ background: 'radial-gradient(600px circle at var(--mx) var(--my), rgba(47,140,255,0.06), transparent 40%)' }}
      />
      {children}
    </Tag>
  )
}
