import clsx from 'clsx'

/** Stilizatsiyalangan LEP tayanchi silueti */
export function TowerMark({ className, size = 28 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 2L13.6 9H18.4L16 2ZM13.6 9L11 30M18.4 9L21 30M13.6 9H18.4M12.6 16H19.4M11.8 23H20.2M13.6 9L19.4 16M18.4 9L12.6 16M12.6 16L20.2 23M19.4 16L11.8 23M11.8 23L21 30M20.2 23L11 30M6 12H26M6 12L8 14.5M26 12L24 14.5M8 17.5H24"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="square"
      />
      <path d="M6 12V15.5M26 12V15.5" stroke="var(--c-accent)" strokeWidth="1.6" />
    </svg>
  )
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5 text-text', className)}>
      <TowerMark size={30} />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[19px] font-semibold tracking-[0.04em] uppercase">Energy New Stroy</span>
          <span className="t-label mt-0.5 text-[12px] text-muted">Metall · LEP · 35–750 kV</span>
        </span>
      )}
    </span>
  )
}
