// World 1: dawn, East Asia inspired (abstract). Blossom, jade, ink blue, paper, mist, vermilion (world bible).
// Shapes: layered misty hills, small village roofs with upturned eaves, pines, blossom trees, a wooden pavilion,
// bamboo and reeds in front. No real landmark, no flag, no religious symbol.

import { TILE_W, curvedRoof, ellipse, grad, layerSvg, line, mix, path, polyPath, rect, ridge, ridgeY, rng, wrapped } from './svgkit.mjs'

const C = { blossom: '#F4C6D0', jade: '#6FA58C', ink: '#2E4A62', paper: '#F7F1E3', mist: '#DDE7E3', vermilion: '#D94F30' }

export const GEOMETRY = { far: { y: 250, h: 330 }, mid: { y: 330, h: 300 }, foreground: { y: 560, h: 340 } }

function blossomTree(x, y, s, seed) {
  const r = rng(seed)
  const trunk = `<path d="M${x} ${y} C${x - 6 * s} ${y - 40 * s} ${x + 10 * s} ${y - 70 * s} ${x + 2 * s} ${y - 110 * s}" stroke="${C.ink}" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/>` +
    `<path d="M${x + 3 * s} ${y - 80 * s} C${x + 25 * s} ${y - 95 * s} ${x + 40 * s} ${y - 100 * s} ${x + 55 * s} ${y - 125 * s}" stroke="${C.ink}" stroke-width="${4 * s}" fill="none" stroke-linecap="round"/>` +
    `<path d="M${x} ${y - 70 * s} C${x - 25 * s} ${y - 90 * s} ${x - 40 * s} ${y - 95 * s} ${x - 52 * s} ${y - 120 * s}" stroke="${C.ink}" stroke-width="${4 * s}" fill="none" stroke-linecap="round"/>`
  let crown = ''
  const centres = [[0, -118], [-48, -122], [54, -128], [-20, -148], [26, -150], [-62, -100], [66, -104]]
  for (const [dx, dy] of centres) {
    for (let i = 0; i < 6; i++) {
      const rr = (16 + r() * 16) * s
      const col = [C.blossom, mix(C.blossom, '#ffffff', 0.45), mix(C.blossom, C.vermilion, 0.2)][Math.floor(r() * 3)]
      crown += ellipse(x + (dx + (r() - 0.5) * 36) * s, y + (dy + (r() - 0.5) * 26) * s, rr * 1.1, rr * 0.85, col, 0.92)
    }
  }
  return trunk + crown
}

function pine(x, y, h, col) {
  let t = ''
  const tiers = 4
  for (let i = 0; i < tiers; i++) {
    const w = h * (0.5 - i * 0.09)
    const yy = y - h + (i * h) / (tiers + 0.6)
    t += path(`M${x - w / 2} ${yy + h * 0.3} Q${x} ${yy - h * 0.06} ${x + w / 2} ${yy + h * 0.3} Q${x} ${yy + h * 0.2} ${x - w / 2} ${yy + h * 0.3} Z`, col)
  }
  return line(x, y, x, y - h * 0.5, mix(col, '#000000', 0.3), h * 0.06) + t
}

function pavilion(x, y, s) {
  const dark = mix(C.ink, '#000000', 0.15)
  let g = rect(x - 70 * s, y - 8 * s, 140 * s, 10 * s, dark, 2)
  for (const dx of [-56, -19, 19, 56]) g += rect(x + (dx - 3) * s, y - 62 * s, 6 * s, 56 * s, dark, 2)
  g += rect(x - 62 * s, y - 68 * s, 124 * s, 7 * s, C.vermilion, 2)
  g += curvedRoof(x, y - 76 * s, 168 * s, 44 * s, dark, mix(C.vermilion, C.ink, 0.2))
  g += ellipse(x, y - 36 * s, 5 * s, 7 * s, C.vermilion) + ellipse(x, y - 36 * s, 11 * s, 14 * s, C.vermilion, 0.25)
  return g
}

function farVillage(pts, xs) {
  return xs.map((x) => {
    const y = ridgeY(pts, x) + 2
    const col = mix(C.ink, C.mist, 0.55)
    return wrapped(x, (xx) => rect(xx - 9, y - 12, 18, 12, mix(C.paper, C.mist, 0.4)) + curvedRoof(xx, y - 14, 34, 12, col, col))
  }).join('')
}

export function far() {
  const a = ridge({ seed: 3, base: 470, amp: 78, waves: 4 })
  const b = ridge({ seed: 8, base: 512, amp: 52, waves: 4 })
  const defs =
    grad('fa', [[0, mix(C.mist, C.blossom, 0.35), 1], [1, C.mist, 1]]) +
    grad('fb', [[0, mix(C.jade, C.mist, 0.55), 1], [1, mix(C.jade, C.mist, 0.85), 1]]) +
    grad('fog', [[0, '#ffffff', 0], [0.6, '#ffffff', 0.5], [1, '#ffffff', 0]])
  const body =
    path(polyPath(a, 600), 'url(#fa)') +
    path(polyPath(b, 600), 'url(#fb)') +
    farVillage(b, [180, 360, 420, 900, 1120, 1480]) +
    rect(-10, 500, TILE_W + 20, 100, 'url(#fog)')
  return layerSvg({ height: GEOMETRY.far.h, y0: GEOMETRY.far.y, defs, body, blur: 1.1 })
}

export function mid() {
  const hill = ridge({ seed: 14, base: 560, amp: 40, waves: 4 })
  const defs = grad('hill', [[0, C.jade, 1], [1, mix(C.jade, C.ink, 0.35), 1]]) + grad('hz', [[0, '#ffffff', 0], [0.5, '#ffffff', 0.32], [1, '#ffffff', 0]])
  let body = path(polyPath(hill, 640), 'url(#hill)') + rect(-10, 520, TILE_W + 20, 60, 'url(#hz)')
  const r = rng(21)
  for (const x of [60, 210, 330, 1240, 1380, 1560, 700, 1050]) {
    const h = 50 + r() * 50
    body += wrapped(x, (xx) => pine(xx, ridgeY(hill, ((xx % TILE_W) + TILE_W) % TILE_W) + 8, h, mix(C.ink, C.jade, 0.35 + r() * 0.15)))
  }
  for (const [x, s, seed] of [[470, 0.9, 1], [1330, 1.05, 2], [1630, 0.8, 3]]) body += wrapped(x, (xx) => blossomTree(xx, ridgeY(hill, ((xx % TILE_W) + TILE_W) % TILE_W) + 6, s, seed))
  body += wrapped(920, (xx) => pavilion(xx, ridgeY(hill, ((xx % TILE_W) + TILE_W) % TILE_W) + 4, 0.9))
  body += rect(-10, 596, TILE_W + 20, 40, mix(C.ink, C.jade, 0.6))
  return layerSvg({ height: GEOMETRY.mid.h, y0: GEOMETRY.mid.y, defs, body })
}

function bamboo(x, y, h, sway, col, leaf) {
  const r = rng(Math.round(x))
  let g = ''
  const w = 9
  const segs = Math.floor(h / 48)
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs
    const t1 = (i + 1) / segs
    const x0 = x + sway * t0 * t0
    const x1 = x + sway * t1 * t1
    g += `<path d="M${x0} ${y - h * t0} L${x1} ${y - h * t1}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`
    g += rect(x1 - w * 0.75, y - h * t1 - 2, w * 1.5, 4, mix(col, '#000000', 0.25), 1)
    if (i > 1 && i % 2 === 0) {
      const dir = r() > 0.5 ? 1 : -1
      g += path(`M${x1} ${y - h * t1} q${dir * 40} -16 ${dir * 78} 18 q${dir * -40} -2 ${dir * -78} -18 Z`, leaf) + path(`M${x1} ${y - h * t1} q${dir * 30} 6 ${dir * 62} 44 q${dir * -34} -16 ${dir * -62} -44 Z`, leaf)
    }
  }
  return g
}

export function foreground() {
  const dark = mix(C.ink, '#000000', 0.25)
  const ground = ridge({ seed: 41, base: 878, amp: 16, waves: 3 })
  let body = path(polyPath(ground, 900), dark)
  for (const [x, h, sway] of [[110, 300, 16], [150, 230, -10], [190, 190, 12], [820, 140, 8], [860, 190, -12], [1450, 320, -18], [1500, 250, 10], [1546, 200, 14]]) {
    body += wrapped(x, (xx) => bamboo(xx, 890, h, sway, dark, mix(C.ink, C.jade, 0.15)))
  }
  const r = rng(5)
  for (let i = 0; i < 70; i++) {
    const x = r() * TILE_W
    const h = 24 + r() * 46
    body += wrapped(x, (xx) => path(`M${xx} 892 Q${xx + (r() - 0.5) * 30} ${892 - h * 0.6} ${xx + (r() - 0.5) * 40} ${892 - h} Q${xx + 4} ${892 - h * 0.5} ${xx + 5} 892 Z`, dark))
  }
  for (let i = 0; i < 26; i++) body += ellipse(r() * TILE_W, 868 + r() * 22, 4 + r() * 3, 2.4, C.blossom, 0.85)
  return layerSvg({ height: GEOMETRY.foreground.h, y0: GEOMETRY.foreground.y, defs: '', body })
}

export const LAYERS = { far, mid, foreground }
