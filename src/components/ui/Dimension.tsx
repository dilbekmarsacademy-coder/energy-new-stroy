import clsx from 'clsx'

/** O'lcham chizig'i dekori (texnik chizma uslubi): |←—— L = 1 800 ——→| */
export function DimensionDivider({ label, className, vertical = false }: { label?: string; className?: string; vertical?: boolean }) {
  if (vertical)
    return (
      <div aria-hidden="true" className={clsx('relative flex h-full w-6 flex-col items-center text-line-strong', className)}>
        <span className="h-px w-3 bg-current" />
        <svg width="8" height="6" viewBox="0 0 8 6" className="text-amber/70"><path d="M4 0L8 6H0z" fill="currentColor" /></svg>
        <span className="w-px flex-1 bg-current" />
        {label && <span className="t-label absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90 bg-bg px-2 text-[10px] whitespace-nowrap text-muted">{label}</span>}
        <svg width="8" height="6" viewBox="0 0 8 6" className="rotate-180 text-amber/70"><path d="M4 0L8 6H0z" fill="currentColor" /></svg>
        <span className="h-px w-3 bg-current" />
      </div>
    )
  return (
    <div aria-hidden="true" className={clsx('flex items-center gap-0 text-line-strong', className)}>
      <span className="h-3 w-px bg-current" />
      <svg width="6" height="8" viewBox="0 0 6 8" className="text-amber/70"><path d="M0 4L6 0V8z" fill="currentColor" /></svg>
      <span className="h-px flex-1 bg-current" />
      {label && <span className="t-label px-3 text-[10px] text-muted">{label}</span>}
      <span className="h-px flex-1 bg-current" />
      <svg width="6" height="8" viewBox="0 0 6 8" className="text-amber/70"><path d="M6 4L0 0V8z" fill="currentColor" /></svg>
      <span className="h-3 w-px bg-current" />
    </div>
  )
}
