// World 2: golden afternoon after light rain, Europe inspired (abstract). Warm stone, terracotta, river teal, ivy,
// wet slate, cream sky (world bible). Shapes: hazy slate hills with small gabled houses and a windmill,
// a riverside row of gabled houses with lit windows, poplars, a stone embankment with arches, and in front
// an iron lamp post, ivy and flower boxes. No real landmark, no flag, no religious building (no steeples).

import { TILE_W, ellipse, gable, grad, layerSvg, line, mix, path, polyPath, rect, ridge, ridgeY, rng, wrapped } from './svgkit.mjs'

const C = { stone: '#D8C3A0', terracotta: '#C0643E', teal: '#3D8C8A', ivy: '#5E7F3E', slate: '#6B737A', cream: '#F3E7CF' }
const WARM = '#F6CC7A'

export const GEOMETRY = { far: { y: 250, h: 330 }, mid: { y: 330, h: 300 }, foreground: { y: 560, h: 340 } }

function house(x, base, w, h, wall, roof, seed) {
  const r = rng(seed)
  let g = rect(x - w / 2, base - h, w, h, wall) + rect(x - w / 2, base - h, w, 6, mix(wall, '#000000', 0.12))
  g += gable(x, base - h - w * 0.36, w, w * 0.36, roof, mix(roof, '#ffffff', 0.25))
  if (r() > 0.4) g += rect(x + w * 0.18, base - h - w * 0.5, 9, 22, mix(wall, '#000000', 0.25)) // chimney
  const cols = Math.max(1, Math.floor(w / 34))
  const rows = Math.max(1, Math.floor((h - 26) / 38))
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const wx = x - w / 2 + (w / cols) * (i + 0.5) - 8
      const wy = base - h + 14 + j * 38
      const lit = r() > 0.35
      g += rect(wx, wy, 16, 22, lit ? WARM : mix(C.slate, C.cream, 0.3), 2) + line(wx + 8, wy, wx + 8, wy + 22, mix(wall, '#000000', 0.45), 1.6) + line(wx, wy + 11, wx + 16, wy + 11, mix(wall, '#000000', 0.45), 1.6)
      g += rect(wx - 2, wy + 22, 20, 4, mix(wall, '#000000', 0.25))
    }
  }
  g += rect(x - 8, base - 28, 16, 28, mix(C.terracotta, '#000000', 0.35), 3) // door
  return g
}

function poplar(x, base, h, col) {
  return rect(x - 2.5, base - 14, 5, 14, mix(col, '#000000', 0.5)) + ellipse(x, base - h * 0.5 - 8, h * 0.13, h * 0.5, col) + ellipse(x + h * 0.04, base - h * 0.55 - 8, h * 0.08, h * 0.4, mix(col, '#ffffff', 0.18), 0.7)
}

function windmill(x, base, s, col) {
  let g = path(`M${x - 16 * s} ${base} L${x - 9 * s} ${base - 70 * s} L${x + 9 * s} ${base - 70 * s} L${x + 16 * s} ${base} Z`, col)
  g += path(`M${x - 12 * s} ${base - 70 * s} L${x} ${base - 92 * s} L${x + 12 * s} ${base - 70 * s} Z`, mix(col, '#000000', 0.2))
  for (const a of [20, 110, 200, 290]) {
    const rad = (a * Math.PI) / 180
    const cx = x
    const cy = base - 74 * s
    g += line(cx, cy, cx + Math.cos(rad) * 52 * s, cy + Math.sin(rad) * 52 * s, col, 3 * s)
    g += path(`M${cx + Math.cos(rad) * 18 * s} ${cy + Math.sin(rad) * 18 * s} l${Math.cos(rad) * 34 * s - Math.sin(rad) * 9 * s} ${Math.sin(rad) * 34 * s + Math.cos(rad) * 9 * s} l${Math.sin(rad) * 18 * s} ${-Math.cos(rad) * 18 * s} Z`, mix(col, '#ffffff', 0.25), 'fill-opacity=".7"')
  }
  return g
}

export function far() {
  const a = ridge({ seed: 5, base: 470, amp: 70, waves: 4 })
  const b = ridge({ seed: 12, base: 515, amp: 45, waves: 4 })
  const defs = grad('fa', [[0, mix(C.slate, C.cream, 0.6), 1], [1, mix(C.slate, C.cream, 0.85), 1]]) + grad('fb', [[0, mix(C.ivy, C.cream, 0.55), 1], [1, mix(C.ivy, C.cream, 0.82), 1]]) + grad('fog', [[0, '#fff7e6', 0], [0.6, '#fff7e6', 0.5], [1, '#fff7e6', 0]])
  let body = path(polyPath(a, 600), 'url(#fa)') + path(polyPath(b, 600), 'url(#fb)')
  body += wrapped(1210, (x) => windmill(x, ridgeY(a, ((x % TILE_W) + TILE_W) % TILE_W) + 2, 0.9, mix(C.slate, C.cream, 0.35)))
  const r = rng(9)
  for (const x of [120, 170, 520, 560, 610, 880, 930, 1480, 1530]) {
    const w = 22 + r() * 14
    const h = 14 + r() * 12
    body += wrapped(x, (xx) => {
      const y = ridgeY(b, ((xx % TILE_W) + TILE_W) % TILE_W) + 3
      return rect(xx - w / 2, y - h, w, h, mix(C.stone, C.cream, 0.4)) + gable(xx, y - h - w * 0.4, w, w * 0.4, mix(C.terracotta, C.cream, 0.45), mix(C.terracotta, C.cream, 0.6))
    })
  }
  body += rect(-10, 500, TILE_W + 20, 100, 'url(#fog)')
  return layerSvg({ height: GEOMETRY.far.h, y0: GEOMETRY.far.y, defs, body, blur: 1 })
}

export function mid() {
  const base = 566
  const r = rng(33)
  let body = ''
  const spots = [90, 215, 350, 500, 650, 800, 980, 1110, 1260, 1390, 1520, 1650]
  spots.forEach((x, i) => {
    const w = 92 + r() * 40
    const h = 96 + r() * 56
    const wall = [C.cream, C.stone, mix(C.cream, C.stone, 0.5)][i % 3]
    const roof = [C.terracotta, mix(C.terracotta, C.slate, 0.35), C.terracotta, C.slate][i % 4]
    body += wrapped(x, (xx) => house(xx, base, w, h, wall, roof, 100 + i))
  })
  for (const [x, h] of [[165, 190], [305, 170], [745, 200], [1050, 180], [1330, 195], [1595, 175]]) body += wrapped(x, (xx) => poplar(xx, base, h, mix(C.ivy, '#1d3a14', 0.15 + r() * 0.2)))
  // Stone embankment with arches along the river.
  const wall = mix(C.stone, C.slate, 0.35)
  body += rect(-10, base - 4, TILE_W + 20, 66, wall)
  body += rect(-10, base - 8, TILE_W + 20, 8, mix(C.stone, '#ffffff', 0.25))
  for (let x = 40; x < TILE_W; x += 170) body += path(`M${x - 40} ${base + 62} L${x - 40} ${base + 30} Q${x} ${base - 6} ${x + 40} ${base + 30} L${x + 40} ${base + 62} Z`, mix(C.teal, '#08201f', 0.55))
  for (let y = base + 8; y < base + 60; y += 14) body += line(-10, y, TILE_W + 10, y, mix(wall, '#000000', 0.2), 1.4, 'stroke-opacity=".5"')
  for (let i = 0; i < 40; i++) body += ellipse(r() * TILE_W, base - 4 + r() * 6, 7 + r() * 6, 5, C.ivy, 0.9)
  return layerSvg({ height: GEOMETRY.mid.h, y0: GEOMETRY.mid.y, defs: '', body })
}

function lamp(x, base) {
  const iron = mix(C.slate, '#000000', 0.55)
  let g = rect(x - 10, base - 18, 20, 18, iron, 3) + rect(x - 4, base - 190, 8, 176, iron, 2) + rect(x - 11, base - 202, 22, 10, iron, 3)
  g += path(`M${x - 18} ${base - 222} L${x + 18} ${base - 222} L${x + 12} ${base - 202} L${x - 12} ${base - 202} Z`, WARM, 'fill-opacity=".95"')
  g += path(`M${x - 22} ${base - 222} L${x} ${base - 242} L${x + 22} ${base - 222} Z`, iron)
  g += `<circle cx="${x}" cy="${base - 212}" r="90" fill="url(#lg)"/>`
  return g
}

export function foreground() {
  const dark = mix(C.slate, '#000000', 0.5)
  const ground = ridge({ seed: 60, base: 880, amp: 12, waves: 3 })
  let body = path(polyPath(ground, 900), dark)
  const r = rng(14)
  // Cobble edge
  for (let x = 0; x < TILE_W; x += 34) body += rect(x + (r() * 6), 866 + r() * 6, 28, 12, mix(dark, C.stone, 0.12), 5)
  body += wrapped(300, (x) => lamp(x, 888))
  body += wrapped(1180, (x) => lamp(x, 888))
  // Ivy and geraniums in a flower box
  for (const x of [620, 1500]) {
    body += wrapped(x, (xx) => rect(xx - 60, 840, 120, 40, mix(C.terracotta, '#000000', 0.6), 4))
    for (let i = 0; i < 18; i++) body += wrapped(x, (xx) => ellipse(xx - 54 + i * 6.4, 836 - r() * 14, 9, 8, mix(C.ivy, '#10240c', 0.45)))
    for (let i = 0; i < 7; i++) body += wrapped(x, (xx) => ellipse(xx - 46 + i * 15, 822 - r() * 10, 6, 6, mix(C.terracotta, '#2a0d05', 0.3)))
  }
  for (let i = 0; i < 60; i++) {
    const x = r() * TILE_W
    const h = 22 + r() * 40
    body += wrapped(x, (xx) => path(`M${xx} 890 Q${xx + (r() - 0.5) * 24} ${890 - h * 0.6} ${xx + (r() - 0.5) * 30} ${890 - h} Q${xx + 3} ${890 - h * 0.5} ${xx + 4} 890 Z`, mix(dark, C.ivy, 0.18)))
  }
  const defs = '<radialGradient id="lg"><stop offset="0" stop-color="' + WARM + '" stop-opacity=".55"/><stop offset="1" stop-color="' + WARM + '" stop-opacity="0"/></radialGradient>'
  return layerSvg({ height: GEOMETRY.foreground.h, y0: GEOMETRY.foreground.y, defs, body })
}

export const LAYERS = { far, mid, foreground }
