import * as THREE from 'three'
import { PartBuilder, v, type V3 } from '../builder'
import type { MatKind } from '../materials'

/** Konussimon (ko'p qirrali yoki dumaloq) val: yorug'lik tayanchlari, machtalar, kolonnalar */
export function taperedShaft(
  pb: PartBuilder,
  y0: number,
  y1: number,
  r0: number,
  r1: number,
  radial: { high: number; low: number },
  kind: MatKind = 'steel',
  x = 0,
  z = 0,
) {
  const h = y1 - y0
  const m = new THREE.Matrix4().makeTranslation(x, y0 + h / 2, z)
  pb.geo(
    (lod) => new THREE.CylinderGeometry(r1, r0, h, lod === 'high' ? radial.high : radial.low, 1, false),
    m,
    kind,
    [
      [v(x - r0, y0), v(x - r1, y1), v(x + r1, y1), v(x + r0, y0), v(x - r0, y0)],
    ],
    new THREE.Box3(v(x - r0, y0, z - r0), v(x + r0, y1, z + r0)),
  )
}

/** Egri quvur (kronshteyn, arka) — TubeGeometry */
export function curveTube(pb: PartBuilder, curve: THREE.Curve<THREE.Vector3>, r: number, kind: MatKind = 'steel') {
  const pts = curve.getPoints(16)
  const box = new THREE.Box3().setFromPoints(pts)
  box.expandByScalar(r)
  pb.geo((lod) => new THREE.TubeGeometry(curve, lod === 'high' ? 40 : 16, r, lod === 'high' ? 12 : 6, false), new THREE.Matrix4(), kind, [pts], box)
}

/** Ankerli boltlar halqasi */
export function boltCircle(pb: PartBuilder, c: V3, radius: number, count: number, len = 0.16, d = 0.032) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.PI / count
    const x = c.x + Math.cos(a) * radius
    const z = c.z + Math.sin(a) * radius
    pb.tube(v(x, c.y - 0.03, z), v(x, c.y + len, z), d)
    pb.block(v(x, c.y + 0.045, z), v(d * 1.9, d * 1.1, d * 1.9))
  }
}

/** Poydevor tumbasi + flanes plita + boltlar (yakka tayanchlar uchun) */
export function padFoundation(pb: PartBuilder, plate: number, pedestal: number, bolts = 4, ribs = 0, shaftR = 0) {
  const top = 0.4
  pb.block(v(0, top / 2, 0), v(pedestal, top, pedestal), 'concrete')
  pb.block(v(0, top + 0.02, 0), v(plate, 0.04, plate))
  boltCircle(pb, v(0, top + 0.04, 0), plate * 0.4, bolts)
  for (let i = 0; i < ribs; i++) {
    const a = (i / ribs) * Math.PI * 2
    const rr = shaftR + 0.07
    pb.block(
      v(Math.cos(a) * rr, top + 0.04 + 0.14, Math.sin(a) * rr),
      v(0.14, 0.28, 0.014),
      'steel',
      new THREE.Euler(0, -a, 0),
    )
  }
  return top + 0.04
}
