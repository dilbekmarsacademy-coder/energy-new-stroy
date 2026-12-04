import clsx from 'clsx'

/** Blueprint uslubidagi skeleton: to'r fon + yurib o'tuvchi yorug'lik + burchak belgilari */
export function Skeleton({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={clsx('bg-blueprint relative overflow-hidden rounded-[2px] border border-dashed border-line bg-surface', className)} aria-busy="true" aria-live="polite">
      <div className="absolute inset-0 animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-[rgba(47,140,255,0.08)] to-transparent" />
      {['left-2 top-2 border-l border-t', 'right-2 top-2 border-r border-t', 'left-2 bottom-2 border-l border-b', 'right-2 bottom-2 border-r border-b'].map((c) => (
        <span key={c} className={clsx('absolute h-3 w-3 border-accent/60', c)} />
      ))}
      {label && <span className="t-label absolute inset-0 grid place-items-center text-[10px] text-muted">{label}</span>}
    </div>
  )
}
