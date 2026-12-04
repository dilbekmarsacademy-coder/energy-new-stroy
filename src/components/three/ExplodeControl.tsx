import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import { Icon } from '@/components/ui'

/** Slayder + "Ajratish/Yig'ish" tugmasi */
export function ExplodeControl({ value, onChange, className }: { value: number; onChange: (v: number, animate?: boolean) => void; className?: string }) {
  const { t } = useTranslation()
  const id = useId()
  const exploded = value > 0.5
  return (
    <div className={clsx('flex items-center gap-3', className)}>
      <button
        type="button"
        onClick={() => onChange(exploded ? 0 : 1)}
        aria-pressed={exploded}
        className={clsx(
          't-label inline-flex h-9 items-center gap-2 rounded-[2px] border px-3 text-[10.5px] transition-colors',
          exploded ? 'border-amber text-amber' : 'border-line text-text hover:border-line-strong',
        )}
      >
        <Icon name="explode" size={15} />
        {exploded ? t('viewer.assemble') : t('viewer.explode')}
      </button>
      <label htmlFor={id} className="sr-only">
        {t('viewer.explodeLevel')}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(value * 100)}
        onChange={(e) => onChange(Number(e.target.value) / 100, false)}
        className="range-line w-full min-w-[90px] flex-1"
        aria-valuetext={`${Math.round(value * 100)}%`}
      />
      <span className="t-mono w-10 text-right text-[11px] text-muted" aria-hidden="true">
        {Math.round(value * 100)}%
      </span>
    </div>
  )
}
