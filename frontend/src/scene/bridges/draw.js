// Drawing of the six bridge types with Pixi Graphics. Each bridge has four layers:
// shadow (on the water), supports (piers, arches, towers, piles), deck (the beam under the planks), rails (rails, ropes, cables, roof).
// Shapes are abstract: no real landmark is copied (art rule in the world bible).

import { DECK } from '../engine/bridgeSlots.js'
import { hexToNumber, mix } from '../engine/color.js'
import { drawExtra, EXTRA_TYPES } from './draw-more.js'
import { WATERLINE, surfaceY } from './geometry.js'

const X0 = DECK.x
const X1 = DECK.x + DECK.width
const BOTTOM = 960
const STONE = new Set(['stone-arch', 'many-arched-stone', 'moon-arch', 'canal-step', 'many-arch-stone', 'monsoon-causeway'])

function colours(palette, type) {
  const stone = STONE.has(type)
  const base = stone ? mix(palette.far, palette.shade, 0.4) : mix(palette.plank, palette.shade, 0.45)
  return {
    main: base,
    dark: mix(base, '#000000', 0.38),
    light: mix(base, '#ffffff', 0.25),
    ink: mix(palette.shade, '#000000', 0.5),
    accent: hexToNumber(palette.accent),
  }
}

export const pts = (type, step = 20) => {
  const out = []
  for (let x = X0 - 30; x <= X1 + 30; x += step) out.push([x, surfaceY(type, x)])
  return out
}

export function ribbon(g, line, thickness, fill, edge) {
  const poly = []
  for (const [x, y] of line) poly.push(x, y)
  for (let i = line.length - 1; i >= 0; i--) poly.push(line[i][0], line[i][1] + thickness)
  g.poly(poly).fill(fill)
  if (edge) g.poly(poly).stroke({ width: 3, color: edge, join: 'round' })
}

export function stroke(g, line, width, color) {
  g.moveTo(line[0][0], line[0][1])
  for (const [x, y] of line.slice(1)) g.lineTo(x, y)
  g.stroke({ width, color, cap: 'round', join: 'round' })
}

/** Arch opening: a half ellipse on top, straight sides down to `down` (the opening is open to the water). */
export function archHole(cx, baseY, rx, ry, down, n = 28) {
  const poly = []
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI
    poly.push(cx + Math.cos(a) * rx, baseY - Math.sin(a) * ry)
  }
  poly.push(cx + rx, down, cx - rx, down)
  // Opposite winding to the outer shape, so the triangulation cuts a clean hole.
  const rev = []
  for (let i = poly.length - 2; i >= 0; i -= 2) rev.push(poly[i], poly[i + 1])
  return rev
}

/** Draw the bridge. Returns a controller for bridges that move ({ setOpen(u), destroy() }), or null. */
export function drawBridge(PIXI, type, palette, layers) {
  const c = colours(palette, type)
  const { shadow, supports, deck, rails } = layers
  const line = pts(type)

  // Shadow on the water: soft stacked ellipses.
  for (const [k, a] of [[1.1, 0.06], [0.95, 0.07], [0.8, 0.08]]) shadow.ellipse((X0 + X1) / 2, WATERLINE + 26, (DECK.width / 2 + 60) * k, 16 * k).fill({ color: 0x000000, alpha: a })

  // Deck beam under the planks (the planks themselves are drawn per blank by bridge.js).
  if (type !== 'drawbridge') ribbon(deck, line, 30, c.dark, c.ink)

  if (EXTRA_TYPES.has(type)) return drawExtra(PIXI, type, palette, layers, c)

  if (type === 'stone-arch') {
    const top = pts(type).map(([x, y]) => [x, y + 24])
    const poly = [...top.flatMap(([x, y]) => [x, y]), X1 + 40, BOTTOM, X0 - 40, BOTTOM]
    const hole = archHole((X0 + X1) / 2, WATERLINE + 60, DECK.width * 0.36, 230, BOTTOM - 20)
    supports.poly(poly).fill(c.main)
    supports.poly(hole).cut()
    supports.poly(poly).stroke({ width: 3, color: c.ink })
    supports.poly(hole).stroke({ width: 3, color: c.ink })
    // Stone courses
    for (let i = 0; i < 9; i++) supports.moveTo(X0 - 30 + i * 118, DECK.y - 40).lineTo(X0 - 30 + i * 118, DECK.y + 8)
    supports.stroke({ width: 2, color: c.dark, alpha: 0.5 })
    // Parapet
    ribbon(rails, line.map(([x, y]) => [x, y - 34]), 16, c.light, c.ink)
  } else if (type === 'many-arched-stone') {
    const top = pts(type).map(([x, y]) => [x, y + 24])
    const poly = [...top.flatMap(([x, y]) => [x, y]), X1 + 40, BOTTOM, X0 - 40, BOTTOM]
    const n = 5
    const span = DECK.width / n
    const holes = Array.from({ length: n }, (_, i) => archHole(X0 + span * (i + 0.5), WATERLINE + 70, span * 0.36, 150, BOTTOM - 20))
    supports.poly(poly).fill(c.main)
    for (const h of holes) supports.poly(h).cut()
    supports.poly(poly).stroke({ width: 3, color: c.ink })
    for (const h of holes) supports.poly(h).stroke({ width: 3, color: c.ink })
    ribbon(rails, line.map(([x, y]) => [x, y - 30]), 14, c.light, c.ink)
  } else if (type === 'wooden-zigzag') {
    // Low boards on staggered piles, no rails: posts at the corners.
    for (let i = 0; i < 9; i++) {
      const x = X0 + 10 + i * ((DECK.width - 30) / 8)
      const y = DECK.y + 30 + (i % 2) * 14
      supports.roundRect(x - 9, y, 18, BOTTOM - y, 5).fill(c.main).stroke({ width: 2.5, color: c.ink })
    }
    for (let i = 0; i < 5; i++) {
      const x = X0 + i * (DECK.width / 4)
      rails.roundRect(x - 6, DECK.y - 44, 12, 48, 5).fill(c.light).stroke({ width: 2.5, color: c.ink })
      rails.circle(x, DECK.y - 48, 9).fill(c.accent).stroke({ width: 2.5, color: c.ink })
    }
  } else if (type === 'rope') {
    // Two end posts, a rope hand line, and short hangers.
    for (const x of [X0 - 24, X1 + 24]) {
      supports.roundRect(x - 14, DECK.y - 150, 28, BOTTOM - DECK.y + 150, 8).fill(c.main).stroke({ width: 3, color: c.ink })
    }
    const hand = line.map(([x, y]) => [x, y - 80])
    stroke(rails, hand, 7, c.ink)
    stroke(rails, hand, 4, c.light)
    for (let i = 1; i < 12; i++) {
      const [x, y] = hand[Math.floor((i / 12) * (hand.length - 1))]
      rails.moveTo(x, y).lineTo(x, surfaceY(type, x) - 4)
    }
    rails.stroke({ width: 3, color: c.ink })
    stroke(rails, line.map(([x, y]) => [x, y + 34]), 6, c.ink)
  } else if (type === 'suspension') {
    const towerTop = DECK.y - 270
    for (const x of [X0 - 20, X1 + 20]) {
      supports.roundRect(x - 22, towerTop, 44, BOTTOM - towerTop, 10).fill(c.main).stroke({ width: 3, color: c.ink })
      supports.roundRect(x - 34, towerTop - 12, 68, 26, 8).fill(c.light).stroke({ width: 3, color: c.ink })
      supports.roundRect(x - 22, towerTop + 120, 44, 12, 4).fill(c.dark)
    }
    const cable = []
    for (let i = 0; i <= 40; i++) {
      const u = i / 40
      cable.push([X0 - 20 + u * (DECK.width + 40), towerTop + 6 + 120 * (1 - sqr(u))])
    }
    stroke(rails, cable, 8, c.ink)
    stroke(rails, cable, 4.5, c.light)
    for (let i = 1; i < 16; i++) {
      const u = i / 16
      const x = X0 - 20 + u * (DECK.width + 40)
      rails.moveTo(x, towerTop + 6 + 120 * (1 - sqr(u))).lineTo(x, surfaceY(type, x) - 2)
    }
    rails.stroke({ width: 2.5, color: c.ink })
  } else if (type === 'covered-wooden') {
    // Two stone piers, posts, a roof with overhang and a lattice wall at the back.
    for (const x of [X0 + 140, X1 - 140]) supports.roundRect(x - 40, DECK.y + 24, 80, BOTTOM - DECK.y, 6).fill(mix(palette.far, palette.shade, 0.4)).stroke({ width: 3, color: c.ink })
    const roofY = DECK.y - 250
    rails.poly([X0 - 50, roofY + 44, (X0 + X1) / 2, roofY - 44, X1 + 50, roofY + 44, X1 + 30, roofY + 62, (X0 + X1) / 2, roofY - 14, X0 - 30, roofY + 62]).fill(c.dark).stroke({ width: 3, color: c.ink })
    rails.rect(X0 - 30, roofY + 52, DECK.width + 60, 18).fill(c.main).stroke({ width: 3, color: c.ink })
    for (let i = 0; i <= 5; i++) {
      const x = X0 + i * (DECK.width / 5)
      rails.rect(x - 8, roofY + 70, 16, DECK.y - roofY - 66).fill(c.main).stroke({ width: 2.5, color: c.ink })
    }
    for (let i = 0; i < 5; i++) {
      const x = X0 + i * (DECK.width / 5)
      rails.moveTo(x + 8, DECK.y - 60).lineTo(x + DECK.width / 5 - 8, DECK.y - 6).moveTo(x + DECK.width / 5 - 8, DECK.y - 60).lineTo(x + 8, DECK.y - 6)
    }
    rails.stroke({ width: 3, color: c.dark })
    rails.rect(X0 - 30, DECK.y - 62, DECK.width + 60, 8).fill(c.main).stroke({ width: 2.5, color: c.ink })
    // Benches along the back wall, as in the bible (a covered bridge with a roof and benches).
    for (const x of [X0 + 70, X0 + DECK.width * 0.5, X1 - 190]) rails.roundRect(x, DECK.y - 22, 120, 10, 3).fill(c.light).stroke({ width: 2, color: c.ink })
  }
  return null
}

const sqr = (u) => (2 * u - 1) ** 2
