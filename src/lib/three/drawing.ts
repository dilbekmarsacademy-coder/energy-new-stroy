import type { ModelSpec } from './builder'

/* ------------------------------------------------------------------------------------------------
 * Modeldan 2D texnik chizma (old ko'rinish / фасад): a→b element segmentlari XY tekislikka proyeksiya.
 * ---------------------------------------------------------------------------------------------- */

export interface Bounds2 {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

export function specBounds2(spec: ModelSpec): Bounds2 {
  const b = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }
  for (const p of spec.parts)
    for (const s of p.segs)
      for (const [x, y] of [s.a, s.b]) {
        if (x < b.minX) b.minX = x
        if (x > b.maxX) b.maxX = x
        if (y < b.minY) b.minY = y
        if (y > b.maxY) b.maxY = y
      }
  b.minY = Math.min(b.minY, 0)
  return b
}

const f = (n: number) => (Math.round(n * 1000) / 1000).toString()

/** Model koordinatalarida (Y teskari) SVG path: [ingichka, qalin] */
export function specPaths(spec: ModelSpec, thick = 0.12): { thin: string; bold: string; bounds: Bounds2 } {
  let thin = ''
  let bold = ''
  for (const p of spec.parts)
    for (const s of p.segs) {
      const seg = `M${f(s.a[0])} ${f(-s.a[1])}L${f(s.b[0])} ${f(-s.b[1])}`
      if (s.w >= thick) bold += seg
      else thin += seg
    }
  return { thin, bold, bounds: specBounds2(spec) }
}

export interface DrawingMeta {
  company: string
  title: string
  marking: string
  rows: [string, string][]
  dimLabel: (key: string, value: number) => string
  sheetLabel: string
  scaleLabel: string
  dateLabel: string
  note?: string
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** To'liq chizma varag'i (A3 nisbat) — SVG matn */
export function buildDrawingSVG(spec: ModelSpec, meta: DrawingMeta): string {
  const W = 1680
  const Hs = 1188
  const m = 36
  const tbW = 520
  const area = { x: m + 40, y: m + 60, w: W - 2 * m - tbW - 100, h: Hs - 2 * m - 120 }
  const b = specBounds2(spec)
  // o'lcham chiziqlari uchun zaxira
  const padX = (b.maxX - b.minX) * 0.18 + 1
  const padY = (b.maxY - b.minY) * 0.1 + 1
  const bw = b.maxX - b.minX + padX * 2
  const bh = b.maxY - b.minY + padY * 2
  const sc = Math.min(area.w / bw, area.h / bh)
  const ox = area.x + (area.w - (b.maxX - b.minX) * sc) / 2 - b.minX * sc
  const oy = area.y + (area.h + (b.maxY - b.minY) * sc) / 2 + b.minY * sc
  const X = (x: number) => ox + x * sc
  const Yp = (y: number) => oy - y * sc
  const { thin, bold } = specPaths(spec)
  const ink = '#cfe2ff'
  const dim = '#ffb224'

  // o'lcham chiziqlari
  let dims = ''
  for (const d of spec.dims) {
    const off = 34
    const sx = d.side.x
    const sy = d.side.y
    const ax = X(d.a.x) + sx * off
    const ay = Yp(d.a.y) - sy * off
    const bx = X(d.b.x) + sx * off
    const by = Yp(d.b.y) - sy * off
    dims += `<line x1="${f(X(d.a.x))}" y1="${f(Yp(d.a.y))}" x2="${f(ax + sx * 8)}" y2="${f(ay - sy * 8)}" stroke="${dim}" stroke-width="0.8" opacity="0.7"/>`
    dims += `<line x1="${f(X(d.b.x))}" y1="${f(Yp(d.b.y))}" x2="${f(bx + sx * 8)}" y2="${f(by - sy * 8)}" stroke="${dim}" stroke-width="0.8" opacity="0.7"/>`
    dims += `<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}" stroke="${dim}" stroke-width="1.2" marker-start="url(#arr)" marker-end="url(#arr)"/>`
    const mx = (ax + bx) / 2
    const my = (ay + by) / 2
    const vertical = Math.abs(ax - bx) < 1
    const label = esc(meta.dimLabel(d.key, d.value))
    dims += vertical
      ? `<text x="${f(mx + sx * 14)}" y="${f(my)}" fill="${dim}" font-size="18" text-anchor="middle" transform="rotate(-90 ${f(mx + sx * 14)} ${f(my)})" dy="${sx < 0 ? -2 : 6}">${label}</text>`
      : `<text x="${f(mx)}" y="${f(my - (sy >= 0 ? -24 : 10))}" fill="${dim}" font-size="18" text-anchor="middle">${label}</text>`
  }

  // shtamp (title block)
  const tbX = W - m - tbW
  const tbY = Hs - m - 330
  let rows = ''
  const rowH = 34
  meta.rows.forEach(([k, val], i) => {
    const y = tbY + 120 + i * rowH
    rows += `<line x1="${tbX}" y1="${y}" x2="${tbX + tbW}" y2="${y}" stroke="${ink}" stroke-width="0.6" opacity="0.5"/>`
    rows += `<text x="${tbX + 14}" y="${y + 22}" fill="#8FA0B8" font-size="13">${esc(k)}</text>`
    rows += `<text x="${tbX + tbW - 14}" y="${y + 22}" fill="${ink}" font-size="15" text-anchor="end">${esc(val)}</text>`
  })

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hs}" viewBox="0 0 ${W} ${Hs}" font-family="JetBrains Mono, Menlo, Consolas, monospace">
<defs>
<pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#2F8CFF" stroke-opacity="0.08" stroke-width="1"/></pattern>
<marker id="arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 2L10 5L0 8z" fill="${dim}"/></marker>
</defs>
<rect width="${W}" height="${Hs}" fill="#06101F"/>
<rect width="${W}" height="${Hs}" fill="url(#g)"/>
<rect x="${m}" y="${m}" width="${W - 2 * m}" height="${Hs - 2 * m}" fill="none" stroke="${ink}" stroke-width="1.6"/>
<rect x="${m + 8}" y="${m + 8}" width="${W - 2 * m - 16}" height="${Hs - 2 * m - 16}" fill="none" stroke="${ink}" stroke-width="0.6" opacity="0.5"/>
<text x="${m + 28}" y="${m + 44}" fill="${ink}" font-size="15" letter-spacing="2">${esc(meta.company)} · ${esc(meta.sheetLabel)}</text>
<line x1="${area.x - 30}" y1="${f(Yp(0))}" x2="${area.x + area.w + 30}" y2="${f(Yp(0))}" stroke="${ink}" stroke-width="1" stroke-dasharray="14 4 2 4" opacity="0.6"/>
<path d="${transformPath(thin, X, Yp)}" fill="none" stroke="${ink}" stroke-width="0.7" stroke-linecap="round" opacity="0.85"/>
<path d="${transformPath(bold, X, Yp)}" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>
${dims}
<rect x="${tbX}" y="${tbY}" width="${tbW}" height="330" fill="#06101F" stroke="${ink}" stroke-width="1.4"/>
<text x="${tbX + 14}" y="${tbY + 32}" fill="#8FA0B8" font-size="12" letter-spacing="2">${esc(meta.title)}</text>
<text x="${tbX + 14}" y="${tbY + 84}" fill="${ink}" font-size="44" font-weight="700">${esc(meta.marking)}</text>
${rows}
<text x="${tbX + 14}" y="${tbY + 318}" fill="#8FA0B8" font-size="12">${esc(meta.scaleLabel)} · ${esc(meta.dateLabel)}</text>
${meta.note ? `<text x="${m + 28}" y="${Hs - m - 22}" fill="${dim}" font-size="13">${esc(meta.note)}</text>` : ''}
</svg>`
}

function transformPath(d: string, X: (n: number) => number, Yp: (n: number) => number) {
  return d.replace(/([ML])(-?[\d.]+) (-?[\d.]+)/g, (_, c, x, y) => `${c}${f(X(parseFloat(x)))} ${f(Yp(-parseFloat(y)))}`)
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function downloadSVG(svg: string, name: string) {
  downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), name)
}

/** SVG → PNG (2× piksel zichligi) */
export function downloadPNG(svg: string, name: string, scale = 2): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = img.width * scale
      c.height = img.height * scale
      const ctx = c.getContext('2d')
      if (!ctx) return reject(new Error('canvas'))
      ctx.scale(scale, scale)
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)
      c.toBlob((b) => {
        if (!b) return reject(new Error('png'))
        downloadBlob(b, name)
        resolve()
      }, 'image/png')
    }
    img.onerror = (e) => reject(e)
    img.src = url
  })
}
