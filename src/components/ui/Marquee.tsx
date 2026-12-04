import clsx from 'clsx'

/** Cheksiz harakatlanuvchi qator (reduced-motion'da to'xtaydi) */
export function Marquee({ items, className, speed = 40, separator = '·' }: { items: string[]; className?: string; speed?: number; separator?: string }) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((it, i) => (
        <span key={i} className="flex items-center">
          <span className="px-6 md:px-10">{it}</span>
          <span className="text-accent">{separator}</span>
        </span>
      ))}
    </div>
  )
  return (
    <div className={clsx('relative flex overflow-hidden', className)} style={{ maskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)' }}>
      <div className="flex w-max animate-[marquee_var(--dur)_linear_infinite] hover:[animation-play-state:paused]" style={{ ['--dur' as string]: `${speed}s` }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
