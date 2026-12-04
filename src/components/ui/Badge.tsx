import clsx from 'clsx'

type Tone = 'default' | 'accent' | 'amber' | 'success' | 'demo'

export function Badge({ children, tone = 'default', className, title }: { children: React.ReactNode; tone?: Tone; className?: string; title?: string }) {
  return (
    <span
      title={title}
      className={clsx(
        'inline-flex min-h-6 items-center gap-1.5 rounded-[3px] border px-2 text-[12.5px] font-medium',
        tone === 'default' && 'border-line text-muted',
        tone === 'accent' && 'border-[rgba(47,140,255,0.4)] bg-[rgba(47,140,255,0.08)] text-accent',
        tone === 'amber' && 'border-[rgba(255,178,36,0.4)] bg-[rgba(255,178,36,0.06)] text-amber',
        tone === 'success' && 'border-[rgba(62,207,142,0.4)] text-success',
        tone === 'demo' && 'border-dashed border-line-strong text-muted',
        className,
      )}
    >
      {children}
    </span>
  )
}
