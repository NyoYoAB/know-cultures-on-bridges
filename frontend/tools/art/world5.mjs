// World 5: monsoon dusk, then night, Middle East and South Asia inspired (abstract). Turquoise, saffron, deep green,
// sandstone, night indigo, lantern gold (world bible). Shapes: layered night hills, terraced sandstone houses with
// arched lit windows and flat roofs with lanterns, palms and banana leaves, big leaves and lanterns in front.
// No domes, minarets, temples, flags or real landmarks (no religious building).

import { TILE_W, ellipse, grad, layerSvg, line, mix, path, polyPath, rect, ridge, ridgeY, rng, wrapped } from './svgkit.mjs'

const C = { turquoise: '#2AA3A3', saffron: '#F2A33A', green: '#2F6B3F', sand: '#D9B98C', indigo: '#23264F', gold: '#F5D06F' }

export const GEOMETRY = { far: { y: 250, h: 330 }, mid: { y: 330, h: 300 }, foreground: { y: 560, h: 340 } }

function archWindow(x, y, w, h, lit) {
  const fill = lit ? C.gold : mix(C.indigo, '#000000', 0.2)
  return path(`M${x - w / 2} ${y + h} L${x - w / 2} ${y + w / 2} Q${x - w / 2} ${y} ${x} ${y} Q${x + w / 2} ${y} ${x + w / 2} ${y + w / 2} L${x + w / 2} ${y + h} Z`, fill) + (lit ? ellipse(x, y + h / 2, w * 1.3, h * 0.8, C.gold, 0.14) : '')
}

function terrace(x, base, w, floors, wall, seed) {
  const r = rng(seed)
  let g = ''
  const fh = 44
  for (let f = 0; f < floors; f++) {
    const fw = w - f * 22
    const y = base - (f + 1) * fh
    g += rect(x - fw / 2, y, fw, fh + 1, mix(wall, '#000000', f * 0.05)) + rect(x - fw / 2 - 3, y - 4, fw + 6, 6, mix(wall, '#ffffff', 0.18))
    const n = Math.max(1, Math.floor(fw / 38))
    for (let i = 0; i < n; i++) g += archWindow(x - fw / 2 + (fw / n) * (i + 0.5), y + 10, 14, 24, r() > 0.28)
  }
  // Roof edge and lanterns
  const top = base - floors * fh
  const tw = w - (floors - 1) * 22
  g += rect(x - tw / 2 - 4, top - 10, tw + 8, 6, mix(wall, '#000000', 0.25))
  for (let i = 0; i < 3; i++) {
    const lx = x - tw / 2 + 12 + i * ((tw - 24) / 2)
    g += line(lx, top - 10, lx, top - 22, mix(wall, '#000000', 0.5), 2) + ellipse(lx, top - 28, 5, 7, C.saffron) + ellipse(lx, top - 28, 16, 18, C.saffron, 0.18)
  }
  return g
}

function palm(x, base, h, col) {
  let g = `<path d="M${x} ${base} Q${x + h * 0.08} ${base - h * 0.5} ${x + h * 0.02} ${base - h}" stroke="${mix(col, '#000000', 0.45)}" stroke-width="${h * 0.05}" fill="none" stroke-linecap="round"/>`
  const top = { x: x + h * 0.02, y: base - h }
  for (const a of [-160, -125, -90, -55, -20, 15]) {
    const rad = (a * Math.PI) / 180
    const ex = top.x + Math.cos(rad) * h * 0.4
    const ey = top.y + Math.sin(rad) * h * 0.25 + h * 0.16
    g += path(`M${top.x} ${top.y} Q${top.x + Math.cos(rad) * h * 0.25} ${top.y - h * 0.12} ${ex} ${ey} Q${top.x + Math.cos(rad) * h * 0.22} ${top.y - h * 0.02} ${top.x} ${top.y} Z`, col)
  }
  return g
}

export function far() {
  const a = ridge({ seed: 31, base: 478, amp: 56, waves: 3 })
  const b = ridge({ seed: 37, base: 520, amp: 32, waves: 4 })
  const defs = grad('fa', [[0, mix(C.indigo, C.turquoise, 0.3), 1], [1, mix(C.indigo, C.turquoise, 0.55), 1]]) + grad('fb', [[0, mix(C.green, C.indigo, 0.55), 1], [1, mix(C.green, C.turquoise, 0.4), 1]]) + grad('fog', [[0, C.turquoise, 0], [0.6, C.turquoise, 0.28], [1, C.turquoise, 0]])
  let body = path(polyPath(a, 600), 'url(#fa)') + path(polyPath(b, 600), 'url(#fb)')
  // Distant terraced town with a few lit windows.
  const r = rng(6)
  for (const x of [140, 190, 470, 520, 570, 1010, 1060, 1380, 1430, 1560]) {
    const w = 26 + r() * 18
    const h = 18 + r() * 22
    body += wrapped(x, (xx) => {
      const y = ridgeY(b, ((xx % TILE_W) + TILE_W) % TILE_W) + 3
      return rect(xx - w / 2, y - h, w, h, mix(C.sand, C.indigo, 0.55)) + rect(xx - 3, y - h + 5, 6, 8, C.gold, 1) + ellipse(xx, y - h + 9, 12, 10, C.gold, 0.15)
    })
  }
  body += rect(-10, 500, TILE_W + 20, 100, 'url(#fog)')
  return layerSvg({ height: GEOMETRY.far.h, y0: GEOMETRY.far.y, defs, body, blur: 1 })
}

export function mid() {
  const bank = ridge({ seed: 43, base: 570, amp: 10, waves: 3 })
  const defs = grad('bank', [[0, mix(C.sand, C.indigo, 0.55), 1], [1, mix(C.indigo, '#000000', 0.45), 1]]) + grad('hz', [[0, C.turquoise, 0], [0.5, C.turquoise, 0.22], [1, C.turquoise, 0]])
  let body = path(polyPath(bank, 640), 'url(#bank)')
  const wall = mix(C.sand, C.indigo, 0.35)
  for (const [x, w, fl, s] of [[120, 150, 3, 1], [330, 120, 2, 2], [620, 170, 4, 3], [880, 110, 2, 4], [1130, 160, 3, 5], [1400, 130, 2, 6], [1600, 120, 3, 7]]) body += wrapped(x, (xx) => terrace(xx, 574, w, fl, wall, s))
  for (const [x, h] of [[240, 180], [780, 200], [1020, 170], [1290, 190], [1520, 175]]) body += wrapped(x, (xx) => palm(xx, 574, h, mix(C.green, '#06180d', 0.35)))
  body += rect(-10, 500, TILE_W + 20, 90, 'url(#hz)') + rect(-10, 598, TILE_W + 20, 40, mix(C.indigo, '#000000', 0.5))
  return layerSvg({ height: GEOMETRY.mid.h, y0: GEOMETRY.mid.y, defs, body })
}

function bananaLeaf(x, base, h, lean, col) {
  const tipX = x + lean
  const tipY = base - h
  return path(`M${x} ${base} Q${x + lean * 0.2} ${base - h * 0.6} ${tipX} ${tipY} Q${x + lean * 0.9 + 46} ${base - h * 0.55} ${x + 26} ${base} Z`, col) + line(x + 8, base, tipX + 2, tipY + 6, mix(col, '#000000', 0.3), 3)
}

export function foreground() {
  const dark = mix(C.green, '#04100a', 0.7)
  const ground = ridge({ seed: 81, base: 878, amp: 14, waves: 3 })
  let body = path(polyPath(ground, 900), mix(C.indigo, '#000000', 0.6))
  const r = rng(15)
  for (const [x, n] of [[90, 5], [1560, 5], [800, 4]]) {
    for (let i = 0; i < n; i++) body += wrapped(x, (xx) => bananaLeaf(xx + (i - n / 2) * 26, 896, 140 + r() * 190, (i - n / 2) * 34 + (r() - 0.5) * 20, mix(dark, C.green, r() * 0.22)))
  }
  for (let i = 0; i < 60; i++) {
    const x = r() * TILE_W
    const h = 20 + r() * 44
    body += wrapped(x, (xx) => path(`M${xx} 892 Q${xx + (r() - 0.5) * 24} ${892 - h * 0.6} ${xx + (r() - 0.5) * 30} ${892 - h} Q${xx + 3} ${892 - h * 0.5} ${xx + 4} 892 Z`, mix(dark, C.green, 0.15)))
  }
  // Hanging lanterns on thin cords.
  for (const [x, y] of [[420, 640], [1220, 600], [1460, 660]]) {
    body += wrapped(x, (xx) => line(xx, 560, xx, y, mix(dark, '#000000', 0.2), 2) + ellipse(xx, y + 16, 12, 17, C.saffron) + rect(xx - 7, y - 2, 14, 5, mix(dark, '#000000', 0.2), 2) + ellipse(xx, y + 16, 40, 46, C.saffron, 0.16) + ellipse(xx, y + 16, 22, 28, C.gold, 0.2))
  }
  return layerSvg({ height: GEOMETRY.foreground.h, y0: GEOMETRY.foreground.y, defs: '', body })
}

export const LAYERS = { far, mid, foreground }
