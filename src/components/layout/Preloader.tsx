import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '@/store/useUI'
import { useReducedMotion } from '@/hooks/useMedia'

const DURATION = 1700 // ms — 2 s dan oshmaydi

/** Blueprint chiziqlari chiziladi, 0→100% hisoblagich, tayanch silueti yig'iladi. Faqat birinchi kirishda. */
export function Preloader() {
  const { t } = useTranslation()
  const done = useUI((s) => s.preloaderDone)
  const finish = useUI((s) => s.setPreloaderDone)
  const reduced = useReducedMotion()
  const [n, setN] = useState(0)
  const raf = useRef(0)

  useEffect(() => {
    if (done) return
    if (reduced) {
      finish()
      return
    }
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / DURATION)
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100))
      if (p < 1) raf.current = requestAnimationFrame(tick)
      else setTimeout(finish, 180)
    }
    raf.current = requestAnimationFrame(tick)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finish()
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf.current)
      window.removeEventListener('keydown', onKey)
    }
  }, [done, finish, reduced])

  // tayanch silueti chiziqlari (ketma-ket chiziladi)
  const lines = [
    'M60 300 L92 90', 'M140 300 L108 90', 'M92 90 L108 90', 'M100 20 L92 90', 'M100 20 L108 90',
    'M70 235 L130 235', 'M79 175 L121 175', 'M86 125 L114 125',
    'M60 300 L121 175', 'M140 300 L79 175', 'M70 235 L114 125', 'M130 235 L86 125',
    'M30 110 L170 110', 'M30 110 L92 90', 'M170 110 L108 90', 'M40 150 L160 150', 'M40 150 L86 125', 'M160 150 L114 125',
  ]
  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-bg"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          role="status"
          aria-label={t('preloader.loading')}
        >
          <div className="bg-blueprint absolute inset-0 opacity-60" />
          <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
            {[0.2, 0.4, 0.6, 0.8].map((p, i) => (
              <motion.line key={'h' + i} x1="0" x2="100%" y1={`${p * 100}%`} y2={`${p * 100}%`} stroke="var(--c-line)" strokeWidth="1" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }} />
            ))}
            {[0.25, 0.5, 0.75].map((p, i) => (
              <motion.line key={'v' + i} y1="0" y2="100%" x1={`${p * 100}%`} x2={`${p * 100}%`} stroke="var(--c-line)" strokeWidth="1" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, delay: 0.2 + i * 0.08, ease: [0.22, 1, 0.36, 1] }} />
            ))}
          </svg>
          <div className="relative flex flex-col items-center">
            <svg width="200" height="320" viewBox="0 0 200 320" fill="none" aria-hidden="true">
              {lines.map((d, i) => (
                <motion.path key={i} d={d} stroke={i < 5 ? 'var(--c-text)' : 'var(--c-muted)'} strokeWidth={i < 5 ? 1.6 : 1} initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.5, delay: 0.1 + i * 0.06, ease: 'easeOut' }} />
              ))}
              <motion.path d="M30 110 v14 M170 110 v14 M40 150 v14 M160 150 v14" stroke="var(--c-accent)" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.1, duration: 0.4 }} />
              <line x1="0" x2="200" y1="300" y2="300" stroke="var(--c-accent)" strokeOpacity="0.6" strokeDasharray="6 3 1 3" />
            </svg>
            <div className="mt-6 flex w-[220px] items-end justify-between">
              <span className="t-label text-[10px] text-muted">ENERGY NEW STROY</span>
              <span className="t-mono text-3xl leading-none text-text tabular-nums">{String(n).padStart(3, '0')}</span>
            </div>
            <div className="mt-3 h-px w-[220px] bg-line">
              <div className="h-px bg-accent" style={{ width: `${n}%` }} />
            </div>
          </div>
          <button type="button" onClick={finish} className="t-label absolute right-6 bottom-6 border-b border-transparent text-[10.5px] text-muted hover:border-amber hover:text-amber">
            {t('preloader.skip')} →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
