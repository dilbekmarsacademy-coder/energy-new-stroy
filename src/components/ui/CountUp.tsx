import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useMedia'

/** Raqamni 0 dan qiymatgacha sanash. Qiymat raqam bo'lmasa (masalan TODO_REPLACE) — matn sifatida ko'rsatiladi. */
export function CountUp({ value, duration = 1.6, suffix = '', locale = 'ru-RU', className }: { value: number | string; duration?: number; suffix?: string; locale?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduced = useReducedMotion()
  const numeric = typeof value === 'number'
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!numeric || !inView) return
    if (reduced) {
      setN(value)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / (duration * 1000))
      setN(value * (1 - Math.pow(1 - p, 4)))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, numeric, duration, reduced])
  if (!numeric)
    return (
      <span ref={ref} className={className} data-todo="true">
        {value}
      </span>
    )
  return (
    <span ref={ref} className={className}>
      {new Intl.NumberFormat(locale).format(Math.round(n))}
      {suffix}
    </span>
  )
}
