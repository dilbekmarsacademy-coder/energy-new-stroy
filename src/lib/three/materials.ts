import * as THREE from 'three'

export type Finish = 'galvanized' | 'paint' | 'raw'

export type MatKind =
  | 'steel'
  | 'insulator'
  | 'led'
  | 'concrete'
  | 'cable'
  | 'glass'
  | 'dark'
  | 'sign'
  | 'signalRed'
  | 'signalAmber'
  | 'signalGreen'

export const RAL_COLORS = [
  { code: 'RAL 7035', hex: '#C5C7C4' },
  { code: 'RAL 7016', hex: '#383E42' },
  { code: 'RAL 9005', hex: '#0E0E10' },
  { code: 'RAL 9010', hex: '#F1ECE1' },
  { code: 'RAL 5010', hex: '#13447C' },
  { code: 'RAL 6005', hex: '#114232' },
  { code: 'RAL 3020', hex: '#C1121C' },
  { code: 'RAL 1023', hex: '#F0B400' },
] as const

/** Sinkdagi "spangle" (kristall dog'lar) taassurotini beruvchi protsedural roughness xaritasi */
let spangleTex: THREE.DataTexture | null = null
function getSpangleTexture() {
  if (spangleTex) return spangleTex
  const size = 128
  const data = new Uint8Array(size * size * 4)
  // Voronoi'ga o'xshash yumshoq dog'lar
  const seeds = Array.from({ length: 48 }, () => [Math.random() * size, Math.random() * size, Math.random()])
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let best = 1e9
      let val = 0
      for (const [sx, sy, v] of seeds) {
        const dx = Math.min(Math.abs(x - sx), size - Math.abs(x - sx))
        const dy = Math.min(Math.abs(y - sy), size - Math.abs(y - sy))
        const d = dx * dx + dy * dy
        if (d < best) {
          best = d
          val = v
        }
      }
      const n = 150 + val * 90 + (Math.random() - 0.5) * 18
      const i = (y * size + x) * 4
      data[i] = data[i + 1] = data[i + 2] = Math.max(0, Math.min(255, n))
      data[i + 3] = 255
    }
  }
  spangleTex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  spangleTex.wrapS = spangleTex.wrapT = THREE.RepeatWrapping
  spangleTex.repeat.set(2, 2)
  spangleTex.needsUpdate = true
  return spangleTex
}

const FINISH_PRESETS: Record<Finish, { color: string; metalness: number; roughness: number; clearcoat: number }> = {
  // tiniq kulrang-kumush issiq sink
  galvanized: { color: '#b9c2cc', metalness: 0.9, roughness: 0.35, clearcoat: 0.3 },
  paint: { color: '#C5C7C4', metalness: 0.2, roughness: 0.5, clearcoat: 0.6 },
  raw: { color: '#4d535b', metalness: 0.85, roughness: 0.55, clearcoat: 0 },
}

export function finishTarget(finish: Finish, ral?: string) {
  const p = FINISH_PRESETS[finish]
  return { ...p, color: finish === 'paint' && ral ? ral : p.color }
}

/** Galvanizli po'lat (issiq sink) */
export const galvanized = () => {
  const p = FINISH_PRESETS.galvanized
  return new THREE.MeshPhysicalMaterial({
    color: p.color,
    metalness: p.metalness,
    roughness: p.roughness,
    clearcoat: p.clearcoat,
    clearcoatRoughness: 0.45,
    roughnessMap: getSpangleTexture(),
    envMapIntensity: 1.1,
  })
}

/** Lak-bo'yoq qoplama (RAL) */
export const paint = (ral = '#C5C7C4') =>
  new THREE.MeshPhysicalMaterial({ color: ral, metalness: 0.2, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.2 })

/** Xom po'lat */
export const rawSteel = () =>
  new THREE.MeshPhysicalMaterial({ color: '#4d535b', metalness: 0.85, roughness: 0.55 })

/** Shisha izolyator */
export const glass = () =>
  new THREE.MeshPhysicalMaterial({
    color: '#7db7a6',
    metalness: 0,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.88,
    envMapIntensity: 1.6,
  })

/** Chinni (keramik) izolyator */
export const ceramic = () =>
  new THREE.MeshPhysicalMaterial({ color: '#cfc6b6', metalness: 0, roughness: 0.28, clearcoat: 0.9 })

/** LED (emissive) — Bloom faqat shu kabi nuqtalarda ishlaydi */
export const led = (color = '#e6f1ff', intensity = 4) =>
  new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: color, emissiveIntensity: intensity, toneMapped: false })

export interface MaterialSet {
  steel: THREE.MeshPhysicalMaterial
  byKind: Record<MatKind, THREE.Material>
  dispose: () => void
}

/** Har viewer uchun alohida material to'plami: material almashganda geometriya o'zgarmaydi. */
export function createMaterialSet(): MaterialSet {
  const steel = galvanized()
  const byKind: Record<MatKind, THREE.Material> = {
    steel,
    insulator: glass(),
    led: led(),
    concrete: new THREE.MeshStandardMaterial({ color: '#59606a', roughness: 0.95, metalness: 0 }),
    cable: new THREE.MeshStandardMaterial({ color: '#2a2f36', roughness: 0.6, metalness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#cfe3ff',
      roughness: 0.05,
      metalness: 0,
      transparent: true,
      opacity: 0.35,
      clearcoat: 1,
    }),
    dark: new THREE.MeshStandardMaterial({ color: '#1a1f27', roughness: 0.55, metalness: 0.4 }),
    sign: new THREE.MeshStandardMaterial({ color: '#0f4a7a', roughness: 0.4, metalness: 0.1 }),
    signalRed: led('#ff3b30', 3),
    signalAmber: led('#ffb224', 3),
    signalGreen: led('#32d583', 3),
  }
  return {
    steel,
    byKind,
    dispose: () => Object.values(byKind).forEach((m) => m.dispose()),
  }
}

/** Material qoplamasini joyida (in-place) almashtirish; `t` 0..1 orqali silliq o'tish uchun lerp. */
export function applyFinish(
  mat: THREE.MeshPhysicalMaterial,
  from: ReturnType<typeof finishTarget>,
  to: ReturnType<typeof finishTarget>,
  t: number,
) {
  const c0 = new THREE.Color(from.color)
  const c1 = new THREE.Color(to.color)
  mat.color.copy(c0.lerp(c1, t))
  mat.metalness = THREE.MathUtils.lerp(from.metalness, to.metalness, t)
  mat.roughness = THREE.MathUtils.lerp(from.roughness, to.roughness, t)
  mat.clearcoat = THREE.MathUtils.lerp(from.clearcoat, to.clearcoat, t)
}

export function setSpangle(mat: THREE.MeshPhysicalMaterial, on: boolean) {
  const next = on ? getSpangleTexture() : null
  if (mat.roughnessMap !== next) {
    mat.roughnessMap = next
    mat.needsUpdate = true
  }
}
