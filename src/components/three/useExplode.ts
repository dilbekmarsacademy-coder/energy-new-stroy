import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

/** Ajratish holati: ref (3D sahna har kadrda o'qiydi) + GSAP bilan silliq animatsiya */
export function useExplode(initial = 0) {
  const ref = useRef({ v: initial })
  const [target, setTargetState] = useState(initial)
  const tween = useRef<gsap.core.Tween | null>(null)
  const setTarget = useCallback((v: number, animate = true) => {
    setTargetState(v)
    tween.current?.kill()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!animate || reduced) {
      ref.current.v = v
      return
    }
    tween.current = gsap.to(ref.current, { v, duration: 1.3, ease: 'power3.inOut' })
  }, [])
  useEffect(() => () => void tween.current?.kill(), [])
  return { ref, target, setTarget }
}
