import clsx from 'clsx'

/** Mono yorliq: "01 / KATALOG" */
export function SectionLabel({ children, className, tone = 'muted' }: { children: React.ReactNode; className?: string; tone?: 'muted' | 'accent' | 'amber' }) {
  return (
    <p
      className={clsx(
        't-label inline-flex items-center gap-3',
        tone === 'muted' && 'text-muted',
        tone === 'accent' && 'text-accent',
        tone === 'amber' && 'text-amber',
        className,
      )}
    >
      <span aria-hidden="true" className="inline-block h-px w-8 bg-current opacity-60" />
      {children}
    </p>
  )
}
