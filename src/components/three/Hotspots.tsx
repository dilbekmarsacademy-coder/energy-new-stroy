import { useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import clsx from 'clsx'
import type { BuiltPart } from '@/lib/three/builder'

/** Qism markerlari (amber nuqta, pulsatsiya). Ajralishda qism bilan birga harakatlanadi. */
export function HotspotMarkers({
  parts,
  progress,
  selected,
  onSelect,
  label,
}: {
  parts: BuiltPart[]
  progress: MutableRefObject<number[]>
  selected: string | null
  onSelect: (id: string | null) => void
  label: (key: string, suffix?: string) => string
}) {
  // bir xil kalitli qismlardan (L/R) faqat bittasini ko'rsatamiz — chalkashlik bo'lmasin
  const seen = new Set<string>()
  const list = parts
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => {
      const k = p.key + (p.key === 'mastSection' || p.key === 'column' ? p.suffix : '')
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
  return (
    <>
      {list.map(({ p, i }) => (
        <Marker
          key={p.id}
          part={p}
          index={i}
          progress={progress}
          active={selected === p.id}
          onClick={() => onSelect(selected === p.id ? null : p.id)}
          text={label(p.key, p.suffix)}
        />
      ))}
    </>
  )
}

function Marker({
  part,
  index,
  progress,
  active,
  onClick,
  text,
}: {
  part: BuiltPart
  index: number
  progress: MutableRefObject<number[]>
  active: boolean
  onClick: () => void
  text: string
}) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    const t = progress.current[index] ?? 0
    g.current?.position.set(part.anchor.x + part.explode.x * t, part.anchor.y + part.explode.y * t, part.anchor.z + part.explode.z * t)
  })
  return (
    <group ref={g}>
      <Html center zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
        <button
          type="button"
          onClick={onClick}
          aria-pressed={active}
          aria-label={text}
          className="group/hs pointer-events-auto relative grid h-7 w-7 place-items-center rounded-full outline-offset-2"
          style={{ pointerEvents: 'auto' }}
        >
          <span className="absolute inset-0 animate-[pulse-ring_2.2s_ease-out_infinite] rounded-full border border-amber/70" aria-hidden="true" />
          <span
            className={clsx(
              'relative h-3 w-3 rounded-full border-2 border-amber transition-all duration-300',
              active ? 'scale-125 bg-amber shadow-[0_0_16px_rgba(255,178,36,0.8)]' : 'bg-bg group-hover/hs:bg-amber',
            )}
            aria-hidden="true"
          />
          <span className="t-label pointer-events-none absolute top-1/2 left-full ml-2 -translate-y-1/2 rounded-[2px] border border-line bg-[rgb(var(--bg-rgb)/0.85)] px-2 py-1 text-[10px] whitespace-nowrap text-text opacity-0 transition-opacity duration-200 group-hover/hs:opacity-100 group-focus-visible/hs:opacity-100">
            {text}
          </span>
        </button>
      </Html>
    </group>
  )
}
