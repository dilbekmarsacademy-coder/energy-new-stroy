import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import { RAL_COLORS, type Finish } from '@/lib/three/materials'

/** "Issiq sink" ↔ "Bo'yoq (RAL)" ↔ "Xom po'lat" */
export function MaterialSwitcher({
  finish,
  ral,
  onChange,
  className,
}: {
  finish: Finish
  ral: string
  onChange: (f: Finish, ral: string) => void
  className?: string
}) {
  const { t } = useTranslation()
  const opts: { v: Finish; label: string; swatch: string }[] = [
    { v: 'galvanized', label: t('viewer.galvanized'), swatch: 'linear-gradient(135deg,#dfe5ea,#8e98a3)' },
    { v: 'paint', label: t('viewer.paint'), swatch: ral },
    { v: 'raw', label: t('viewer.raw'), swatch: 'linear-gradient(135deg,#5b626b,#2c3036)' },
  ]
  return (
    <div className={clsx('flex flex-col gap-3', className)}>
      <div role="radiogroup" aria-label={t('viewer.material')} className="grid grid-cols-3 gap-1 rounded-[2px] border border-line p-1">
        {opts.map((o) => (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={finish === o.v}
            onClick={() => onChange(o.v, ral)}
            className={clsx(
              't-label flex items-center justify-center gap-2 rounded-[2px] px-2 py-2 text-[10px] transition-colors',
              finish === o.v ? 'bg-surface-2 text-text' : 'text-muted hover:text-text',
            )}
          >
            <span className="h-3 w-3 shrink-0 rounded-full border border-white/20" style={{ background: o.swatch }} aria-hidden="true" />
            <span className="truncate">{o.label}</span>
          </button>
        ))}
      </div>
      {finish === 'paint' && (
        <div role="radiogroup" aria-label={t('viewer.ralLabel')} className="flex flex-wrap gap-2">
          {RAL_COLORS.map((c) => (
            <button
              key={c.code}
              type="button"
              role="radio"
              aria-checked={ral === c.hex}
              aria-label={c.code}
              title={c.code}
              onClick={() => onChange('paint', c.hex)}
              className={clsx(
                'h-7 w-7 rounded-[2px] border transition-transform hover:scale-110',
                ral === c.hex ? 'border-amber ring-2 ring-amber/40' : 'border-white/15',
              )}
              style={{ background: c.hex }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
