// World 4: blue hour with fog and snow, Americas inspired (abstract). Fog, pine, deep teal, copper, snow, dawn gold
// (world bible). Shapes: snow-capped peaks, fog bands, a dark pine forest with snowy boughs, a small timber hut with
// a gold window, copper rock stacks, snowy rocks and bare branches in front. No real landmark, flag or logo.

import { TILE_W, ellipse, grad, layerSvg, mix, path, polyPath, rect, ridge, ridgeY, rng, wrapped } from './svgkit.mjs'

const C = { fog: '#A9B8C6', pine: '#2F5D50', teal: '#1E4E5C', copper: '#B8693A', snow: '#F4F7FA', gold: '#E8C36A' }

export const GEOMETRY = { far: { y: 250, h: 330 }, mid: { y: 330, h: 300 }, foreground: { y: 560, h: 340 } }

function peak(pts, x0, x1, apexY, base, col, snow) {
  const mx = (x0 + x1) / 2
  const g = path(`M${x0} ${base} L${mx - 14} ${apexY + 6} L${mx} ${apexY} L${mx + 22} ${apexY + 14} L${x1} ${base} Z`, col)
  return g + path(`M${mx - 14} ${apexY + 6} L${mx} ${apexY} L${mx + 22} ${apexY + 14} L${mx + 8} ${apexY + 34} L${mx - 2} ${apexY + 22} L${mx - 12} ${apexY + 40} L${mx - 28} ${apexY + 30} Z`, snow)
}

function pine(x, base, h, col, snow) {
  let g = rect(x - 2.5, base - 10, 5, 10, mix(col, '#000000', 0.5))
  const tiers = 5
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers
    const w = h * (0.62 - t * 0.4)
    const y = base - 10 - h * t * 0.92
    g += path(`M${x - w / 2} ${y} L${x} ${y - h * 0.34} L${x + w / 2} ${y} Z`, col)
    g += path(`M${x - w * 0.3} ${y - h * 0.1} L${x} ${y - h * 0.34} L${x + w * 0.3} ${y - h * 0.1} Q${x} ${y - h * 0.02} ${x - w * 0.3} ${y - h * 0.1} Z`, snow, 'fill-opacity=".85"')
  }
  return g
}

function hut(x, base, s) {
  const wood = mix(C.copper, '#2a140a', 0.55)
  let g = rect(x - 38 * s, base - 40 * s, 76 * s, 40 * s, wood)
  for (let i = 1; i < 5; i++) g += rect(x - 38 * s, base - 40 * s + i * 8 * s, 76 * s, 1.5 * s, mix(wood, '#000000', 0.4))
  g += path(`M${x - 48 * s} ${base - 38 * s} L${x} ${base - 74 * s} L${x + 48 * s} ${base - 38 * s} Z`, mix(C.snow, C.fog, 0.2))
  g += rect(x - 12 * s, base - 28 * s, 24 * s, 20 * s, C.gold, 2) + rect(x - 1 * s, base - 28 * s, 2 * s, 20 * s, wood) + ellipse(x, base - 18 * s, 40 * s, 30 * s, C.gold, 0.18)
  g += rect(x + 24 * s, base - 70 * s, 9 * s, 22 * s, mix(wood, '#000000', 0.2))
  return g
}

export function far() {
  const defs = grad('fa', [[0, mix(C.teal, C.fog, 0.55), 1], [1, mix(C.teal, C.fog, 0.85), 1]]) + grad('fog', [[0, C.snow, 0], [0.5, C.snow, 0.55], [1, C.snow, 0]]) + grad('fb', [[0, mix(C.pine, C.fog, 0.5), 1], [1, mix(C.pine, C.fog, 0.8), 1]])
  let body = ''
  for (const [x0, x1, apex, tone] of [[-60, 300, 300, 0.45], [220, 640, 262, 0.55], [560, 960, 316, 0.5], [880, 1300, 276, 0.6], [1220, 1700, 290, 0.5], [1640, 2000, 300, 0.45]]) {
    body += wrapped(0, (off) => peak(null, x0 + off, x1 + off, apex, 560, mix(C.teal, C.fog, tone), mix(C.snow, C.fog, 0.15)))
  }
  body += rect(-10, 410, TILE_W + 20, 100, 'url(#fog)')
  const b = ridge({ seed: 9, base: 520, amp: 30, waves: 4 })
  body += path(polyPath(b, 600), 'url(#fb)') + rect(-10, 500, TILE_W + 20, 90, 'url(#fog)')
  return layerSvg({ height: GEOMETRY.far.h, y0: GEOMETRY.far.y, defs, body, blur: 1.2 })
}

export function mid() {
  const bank = ridge({ seed: 13, base: 566, amp: 16, waves: 3 })
  const defs = grad('bank', [[0, mix(C.pine, '#08140f', 0.35), 1], [1, mix(C.teal, '#08140f', 0.5), 1]]) + grad('hz', [[0, C.snow, 0], [0.5, C.snow, 0.3], [1, C.snow, 0]])
  let body = path(polyPath(bank, 640), 'url(#bank)')
  const r = rng(5)
  const pineCol = mix(C.pine, '#0b1f18', 0.35)
  for (let i = 0; i < 34; i++) {
    const x = (i / 34) * TILE_W + r() * 28
    const h = 70 + r() * 90
    body += wrapped(x, (xx) => pine(xx, ridgeY(bank, ((xx % TILE_W) + TILE_W) % TILE_W) + 6, h, mix(pineCol, C.teal, r() * 0.3), C.snow))
  }
  body += wrapped(980, (x) => hut(x, ridgeY(bank, ((x % TILE_W) + TILE_W) % TILE_W) + 4, 1.1))
  // Copper rock stacks.
  for (const x of [330, 1420]) body += wrapped(x, (xx) => path(`M${xx - 46} 572 L${xx - 34} 520 L${xx - 12} 512 L${xx + 10} 480 L${xx + 34} 520 L${xx + 50} 572 Z`, mix(C.copper, '#2a140a', 0.35)) + path(`M${xx - 12} 512 L${xx + 10} 480 L${xx + 24} 504 L${xx} 514 Z`, C.snow, 'fill-opacity=".85"'))
  body += rect(-10, 500, TILE_W + 20, 90, 'url(#hz)') + rect(-10, 596, TILE_W + 20, 40, mix(C.teal, '#08140f', 0.6))
  return layerSvg({ height: GEOMETRY.mid.h, y0: GEOMETRY.mid.y, defs, body })
}

export function foreground() {
  const dark = mix(C.teal, '#050c0f', 0.72)
  const ground = ridge({ seed: 77, base: 876, amp: 18, waves: 3 })
  let body = path(polyPath(ground, 900), dark) + path(polyPath(ridge({ seed: 77, base: 872, amp: 18, waves: 3 }).map(([x, y]) => [x, y - 6]), 880), mix(C.snow, C.fog, 0.25), 'fill-opacity=".9"')
  const r = rng(12)
  // Bare branches with snow, rising from the edges.
  for (const [x, dir] of [[40, 1], [1650, -1], [880, 1]]) {
    body += wrapped(x, (xx) => `<path d="M${xx} 900 C${xx + dir * 10} 760 ${xx + dir * 50} 700 ${xx + dir * 90} 640 M${xx + dir * 40} 720 C${xx + dir * 80} 700 ${xx + dir * 110} 690 ${xx + dir * 150} 660 M${xx + dir * 28} 770 C${xx - dir * 30} 740 ${xx - dir * 54} 720 ${xx - dir * 80} 690" stroke="${dark}" stroke-width="10" fill="none" stroke-linecap="round"/>`)
  }
  for (const [x, w] of [[300, 130], [720, 90], [1180, 150], [1500, 100]]) body += wrapped(x, (xx) => ellipse(xx, 878, w / 2, 30, dark) + ellipse(xx - 6, 862, w * 0.42, 14, mix(C.snow, C.fog, 0.2), 0.95))
  for (let i = 0; i < 70; i++) body += ellipse(r() * TILE_W, 600 + r() * 280, 1.6 + r() * 1.6, 1.6 + r() * 1.6, C.snow, 0.7)
  return layerSvg({ height: GEOMETRY.foreground.h, y0: GEOMETRY.foreground.y, defs: '', body })
}

export const LAYERS = { far, mid, foreground }
