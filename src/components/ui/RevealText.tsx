import { useRef, type ElementType } from 'react'
import { motion, useInView } from 'framer-motion'
import clsx from 'clsx'
import { useReducedMotion } from '@/hooks/useMedia'

interface Props {
  text: string
  as?: ElementType
  className?: string
  /** 'words' — so'z bo'yicha, 'chars' — harf bo'yicha */
  by?: 'words' | 'chars'
  delay?: number
  stagger?: number
  /** true — darhol (hero), aks holda viewport'ga kirganda */
  immediate?: boolean
  play?: boolean
  id?: string
}

const ease = [0.22, 1, 0.36, 1] as const

/** Matnni "mask reveal" bilan chiqarish. Ekran o'quvchi to'liq matnni o'qiydi. */
export function RevealText({ text, as: Tag = 'h2', className, by = 'words', delay = 0, stagger, immediate, play = true, id }: Props) {
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduced = useReducedMotion()
  const show = play && (immediate || seen)
  const words = text.split(' ')
  const st = stagger ?? (by === 'chars' ? 0.022 : 0.06)
  let idx = 0
  return (
    <Tag ref={ref} id={id} className={clsx(className)} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} aria-hidden="true" className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom whitespace-nowrap">
          {(by === 'chars' ? Array.from(w) : [w]).map((c, ci) => {
            const i = idx++
            return (
              <motion.span
                key={ci}
                className="inline-block will-change-transform"
                initial={reduced ? false : { y: '110%' }}
                animate={reduced ? undefined : show ? { y: '0%' } : { y: '110%' }}
                transition={{ duration: 1.0, ease, delay: delay + i * st }}
              >
                {c}
              </motion.span>
            )
          })}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  )
}

/** Oddiy paragraf/blok uchun yumshoq paydo bo'lish */
export function Reveal({ children, className, delay = 0, y = 24, as: Tag = 'div' }: { children: React.ReactNode; className?: string; delay?: number; y?: number; as?: 'div' | 'li' | 'section' | 'p' }) {
  const reduced = useReducedMotion()
  const M = motion[Tag]
  return (
    <M
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </M>
  )
}
