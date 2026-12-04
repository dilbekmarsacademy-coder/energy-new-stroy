import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useIsTouch, useReducedMotion } from '@/hooks/useMedia'

/** Kichik nuqta + hover'da kengayuvchi halqa. Touch qurilmalarda o'chadi. */
export function Cursor() {
  const touch = useIsTouch()
  const reduced = useReducedMotion()
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'default' | 'hover'>('default')
  const [visible, setVisible] = useState(false)
  const enabled = !touch && !reduced

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-cursor')
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08 })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08 })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3.out' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      setVisible(true)
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      const el = e.target as HTMLElement | null
      if (!el?.closest) return
      if (el.closest('a,button,[role="button"],input,select,textarea,label,summary')) setState('hover')
      else setState('default')
    }
    const leave = () => setVisible(false)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]" style={{ opacity: visible ? 1 : 0, transition: 'opacity .3s' }}>
      <div ref={dot} className="absolute top-0 left-0 -mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-text mix-blend-difference" />
      <div ref={ring} className="absolute top-0 left-0">
        <div
          className="grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border transition-all duration-500 ease-[var(--ease-out)]"
          style={{
            width: state === 'hover' ? 52 : 30,
            height: state === 'hover' ? 52 : 30,
            borderColor: state === 'hover' ? 'rgba(255,178,36,0.8)' : 'rgb(var(--text-rgb) / 0.35)',
          }}
        />
      </div>
    </div>
  )
}
