// Small kit to draw the world art as SVG by code. Everything is original, drawn from simple shapes:
// no traced photos, no stock files, no AI images. Layers are horizontal tiles that repeat without a seam,
// so one tile covers the whole scene while the camera pans.

export const TILE_W = 1700 // design px; the 2x file is 3400 px wide

export function rng(seed) {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const n2 = (v) => Math.round(v * 100) / 100

/** Colour helpers on '#rrggbb'. */
export function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

/** Periodic ridge: heights repeat after TILE_W (integer frequencies). Returns [x, y] points. */
export function ridge({ seed, base, amp, waves = 4, step = 10, w = TILE_W }) {
  const r = rng(seed)
  const parts = Array.from({ length: waves }, (_, i) => ({ k: i + 1 + Math.floor(r() * 2), p: r() * Math.PI * 2, a: 1 / (i + 1) ** 0.9 }))
  const norm = parts.reduce((s, q) => s + q.a, 0)
  const pts = []
  for (let x = 0; x <= w; x += step) {
    let v = 0
    for (const q of parts) v += Math.sin((x / w) * Math.PI * 2 * q.k + q.p) * q.a
    pts.push([x, base - (v / norm) * amp])
  }
  return pts
}

export const ridgeY = (pts, x) => {
  const i = Math.max(0, Math.min(pts.length - 2, Math.floor(x / (pts[1][0] - pts[0][0]))))
  const t = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0])
  return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t
}

export function polyPath(pts, bottom, w = TILE_W) {
  return `M-10 ${bottom} L${pts.map(([x, y]) => `${n2(x)} ${n2(y)}`).join(' L')} L${w + 10} ${bottom} Z`
}

export const grad = (id, stops, vertical = true) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`

/** Wrap a drawing function so it also draws at +-TILE_W: objects near the edge continue on the other side. */
export function wrapped(x, draw, w = TILE_W) {
  return [x - w, x, x + w].map((xx) => draw(xx)).join('')
}

/** Wrap the layer into an SVG document of the tile size. y0 is the top of the layer in design space. */
export function layerSvg({ height, y0, defs = '', body, blur = 0 }) {
  const filter = blur ? `<filter id="soft" x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur stdDeviation="${blur}"/></filter>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${height}" viewBox="0 ${y0} ${TILE_W} ${height}"><defs>${defs}${filter}</defs><g${blur ? ' filter="url(#soft)"' : ''}>${body}</g></svg>`
}

// ---------- Shapes ----------

export const ellipse = (cx, cy, rx, ry, fill, op = 1) => `<ellipse cx="${n2(cx)}" cy="${n2(cy)}" rx="${n2(rx)}" ry="${n2(ry)}" fill="${fill}" fill-opacity="${op}"/>`
export const rect = (x, y, w, h, fill, rx = 0, op = 1) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${rx}" fill="${fill}" fill-opacity="${op}"/>`
export const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`
export const line = (x1, y1, x2, y2, stroke, w, extra = '') => `<line x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`

/** Roof with curved, upturned eaves (generic wooden pavilion, not a copy of any real building). */
export function curvedRoof(cx, y, w, h, fill, edge) {
  const l = cx - w / 2
  const r = cx + w / 2
  const d = `M${n2(l - w * 0.08)} ${n2(y + h * 0.15)} Q${n2(l + w * 0.18)} ${n2(y + h * 0.55)} ${n2(cx)} ${n2(y - h * 0.3)} Q${n2(r - w * 0.18)} ${n2(y + h * 0.55)} ${n2(r + w * 0.08)} ${n2(y + h * 0.15)} Q${n2(cx)} ${n2(y + h * 0.5)} ${n2(l - w * 0.08)} ${n2(y + h * 0.15)} Z`
  return path(d, fill) + line(l - w * 0.06, y + h * 0.17, r + w * 0.06, y + h * 0.17, edge, 3)
}

/** Gabled roof (triangle) with a lighter ridge line. */
export function gable(cx, y, w, h, fill, hi) {
  return path(`M${n2(cx - w / 2 - 6)} ${n2(y + h)} L${n2(cx)} ${n2(y)} L${n2(cx + w / 2 + 6)} ${n2(y + h)} Z`, fill) + line(cx - w / 2 - 6, y + h, cx, y, hi, 2.5)
}
