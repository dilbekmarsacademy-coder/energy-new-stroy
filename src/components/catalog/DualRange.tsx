import { useId } from 'react'

/** Ikki tomonlama diapazon slayderi (min/max) */
export function DualRange({ label, min, max, step = 1, value, onChange, format }: { label: string; min: number; max: number; step?: number; value: [number, number]; onChange: (v: [number, number]) => void; format: (n: number) => string }) {
  const id = useId()
  const [a, b] = value
  const pct = (x: number) => ((x - min) / (max - min)) * 100
  return (
    <fieldset>
      <legend className="mb-3 flex w-full justify-between gap-3 text-[16px] font-semibold text-text">
        <span>{label}</span>
        <span className="text-[15px] font-normal text-muted tabular-nums">
          {format(a)} — {format(b)}
        </span>
      </legend>
      <div className="dual-range relative h-8">
        <span className="absolute top-1/2 right-0 left-0 h-1 -translate-y-1/2 rounded-full bg-line-strong" />
        <span className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-accent" style={{ left: `${pct(a)}%`, right: `${100 - pct(b)}%` }} />
        <label htmlFor={id + 'a'} className="sr-only">{label} min</label>
        <input id={id + 'a'} type="range" min={min} max={max} step={step} value={a} onChange={(e) => onChange([Math.min(Number(e.target.value), b), b])} className="range-line absolute inset-0 w-full" />
        <label htmlFor={id + 'b'} className="sr-only">{label} max</label>
        <input id={id + 'b'} type="range" min={min} max={max} step={step} value={b} onChange={(e) => onChange([a, Math.max(Number(e.target.value), a)])} className="range-line absolute inset-0 w-full" />
      </div>
    </fieldset>
  )
}
