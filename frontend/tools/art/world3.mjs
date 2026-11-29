// World 3: sunset, Africa inspired (abstract). Sunset orange, ochre, baobab brown, acacia violet, river green,
// deep sky (world bible). Shapes: flat-topped hills with a distant waterfall and flying birds, baobab and acacia
// trees on the river bank, tall grass and rocks in front. No real landmark, flag or religious symbol.

import { TILE_W, ellipse, grad, layerSvg, mix, path, polyPath, rect, ridge, ridgeY, rng, wrapped } from './svgkit.mjs'

const C = { sunset: '#F08A3C', ochre: '#D9A441', baobab: '#7A4E2D', violet: '#7B5EA7', river: '#4E8C6A', deep: '#1F3B73' }

export const GEOMETRY = { far: { y: 250, h: 330 }, mid: { y: 330, h: 300 }, foreground: { y: 560, h: 340 } }

function acacia(x, base, s, col) {
  const trunk = mix(C.baobab, '#000000', 0.45)
  let g = path(`M${x - 5 * s} ${base} Q${x - 2 * s} ${base - 50 * s} ${x - 22 * s} ${base - 92 * s} L${x - 14 * s} ${base - 94 * s} Q${x + 2 * s} ${base - 58 * s} ${x + 6 * s} ${base} Z`, trunk)
  g += path(`M${x - 6 * s} ${base - 70 * s} Q${x + 24 * s} ${base - 80 * s} ${x + 40 * s} ${base - 108 * s} L${x + 34 * s} ${base - 110 * s} Q${x + 14 * s} ${base - 88 * s} ${x - 6 * s} ${base - 62 * s} Z`, trunk)
  // Flat umbrella crown made of layered ellipses.
  g += ellipse(x - 6 * s, base - 108 * s, 76 * s, 15 * s, col) + ellipse(x + 30 * s, base - 120 * s, 52 * s, 13 * s, mix(col, '#ffffff', 0.12)) + ellipse(x - 34 * s, base - 120 * s, 40 * s, 11 * s, mix(col, '#000000', 0.1))
  return g
}

function baobab(x, base, s) {
  const bark = C.baobab
  let g = path(`M${x - 34 * s} ${base} Q${x - 24 * s} ${base - 40 * s} ${x - 18 * s} ${base - 96 * s} Q${x - 16 * s} ${base - 120 * s} ${x - 30 * s} ${base - 136 * s} L${x - 18 * s} ${base - 134 * s} L${x - 4 * s} ${base - 150 * s} L${x + 6 * s} ${base - 130 * s} L${x + 26 * s} ${base - 144 * s} L${x + 22 * s} ${base - 120 * s} Q${x + 20 * s} ${base - 96 * s} ${x + 28 * s} ${base - 40 * s} Q${x + 34 * s} ${base - 10 * s} ${x + 38 * s} ${base} Z`, bark)
  g += path(`M${x + 6 * s} ${base} Q${x + 12 * s} ${base - 70 * s} ${x + 14 * s} ${base - 120 * s} Q${x + 28 * s} ${base - 60 * s} ${x + 38 * s} ${base} Z`, mix(bark, '#000000', 0.25), 'fill-opacity=".55"')
  for (const [dx, dy, rx] of [[-30, -136, 24], [-4, -154, 28], [24, -144, 22]]) g += ellipse(x + dx * s, base + dy * s - 8 * s, rx * s, 12 * s, mix(C.river, '#0e2a1a', 0.3))
  return g
}

function bird(x, y, s, col) {
  return path(`M${x - 10 * s} ${y} Q${x - 5 * s} ${y - 7 * s} ${x} ${y} Q${x + 5 * s} ${y - 7 * s} ${x + 10 * s} ${y} Q${x + 5 * s} ${y - 3 * s} ${x} ${y + 2 * s} Q${x - 5 * s} ${y - 3 * s} ${x - 10 * s} ${y} Z`, col)
}

export function far() {
  const a = ridge({ seed: 17, base: 468, amp: 60, waves: 3 })
  const b = ridge({ seed: 23, base: 520, amp: 36, waves: 4 })
  const defs = grad('fa', [[0, mix(C.violet, C.sunset, 0.55), 1], [1, mix(C.violet, C.sunset, 0.8), 1]]) + grad('fb', [[0, mix(C.baobab, C.sunset, 0.5), 1], [1, mix(C.baobab, C.ochre, 0.7), 1]]) + grad('fog', [[0, '#ffd9a0', 0], [0.6, '#ffd9a0', 0.45], [1, '#ffd9a0', 0]]) + grad('fall', [[0, '#ffffff', 0.85], [1, '#ffffff', 0.15]])
  let body = path(polyPath(a, 600), 'url(#fa)')
  // A distant cliff with a thin waterfall (the signature of the end of this world).
  const cx = 1180
  body += wrapped(cx, (x) => path(`M${x - 110} 560 L${x - 96} 420 L${x - 20} 410 L${x + 70} 420 L${x + 120} 560 Z`, mix(C.violet, C.sunset, 0.4)) + rect(x - 8, 416, 14, 150, 'url(#fall)', 5) + ellipse(x - 1, 566, 24, 7, '#ffffff', 0.5))
  body += path(polyPath(b, 600), 'url(#fb)')
  const r = rng(4)
  for (let i = 0; i < 9; i++) body += wrapped(200 + i * 170, (x) => bird(x + r() * 60, 330 + r() * 70, 0.9 + r() * 0.8, mix(C.baobab, C.deep, 0.5)))
  body += rect(-10, 500, TILE_W + 20, 100, 'url(#fog)')
  return layerSvg({ height: GEOMETRY.far.h, y0: GEOMETRY.far.y, defs, body, blur: 1 })
}

export function mid() {
  const bank = ridge({ seed: 29, base: 568, amp: 18, waves: 3 })
  const defs = grad('bank', [[0, mix(C.ochre, C.baobab, 0.35), 1], [1, mix(C.baobab, '#000000', 0.2), 1]]) + grad('hz', [[0, '#ffd9a0', 0], [0.5, '#ffd9a0', 0.3], [1, '#ffd9a0', 0]])
  let body = rect(-10, 520, TILE_W + 20, 70, 'url(#hz)') + path(polyPath(bank, 640), 'url(#bank)')
  const col = mix(C.violet, '#16102a', 0.45)
  for (const [x, s] of [[110, 1], [520, 0.8], [900, 1.1], [1330, 0.9]]) body += wrapped(x, (xx) => acacia(xx, ridgeY(bank, ((xx % TILE_W) + TILE_W) % TILE_W) + 4, s, col))
  for (const [x, s] of [[360, 1.1], [1120, 1.25], [1560, 0.9]]) body += wrapped(x, (xx) => baobab(xx, ridgeY(bank, ((xx % TILE_W) + TILE_W) % TILE_W) + 6, s))
  const r = rng(61)
  for (let i = 0; i < 30; i++) {
    const x = r() * TILE_W
    body += wrapped(x, (xx) => ellipse(xx, ridgeY(bank, ((xx % TILE_W) + TILE_W) % TILE_W) + 2, 12 + r() * 14, 5 + r() * 4, mix(C.river, '#0e2a1a', 0.2 + r() * 0.2), 0.95))
  }
  body += rect(-10, 596, TILE_W + 20, 40, mix(C.baobab, '#000000', 0.35))
  return layerSvg({ height: GEOMETRY.mid.h, y0: GEOMETRY.mid.y, defs, body })
}

export function foreground() {
  const dark = mix(C.baobab, '#120a06', 0.7)
  const ground = ridge({ seed: 71, base: 876, amp: 16, waves: 3 })
  let body = path(polyPath(ground, 900), dark)
  const r = rng(8)
  for (let i = 0; i < 110; i++) {
    const x = r() * TILE_W
    const h = 40 + r() * 150
    const lean = (r() - 0.5) * 50
    body += wrapped(x, (xx) => path(`M${xx - 3} 892 Q${xx + lean * 0.3} ${892 - h * 0.55} ${xx + lean} ${892 - h} Q${xx + lean * 0.4 + 3} ${892 - h * 0.5} ${xx + 4} 892 Z`, mix(dark, C.ochre, 0.05 + r() * 0.12)))
  }
  for (const [x, w] of [[430, 120], [1010, 90], [1480, 140]]) body += wrapped(x, (xx) => ellipse(xx, 880, w / 2, 26, mix(dark, C.baobab, 0.25)) + ellipse(xx - 10, 872, w / 3, 14, mix(dark, C.sunset, 0.1)))
  return layerSvg({ height: GEOMETRY.foreground.h, y0: GEOMETRY.foreground.y, defs: '', body })
}

export const LAYERS = { far, mid, foreground }
