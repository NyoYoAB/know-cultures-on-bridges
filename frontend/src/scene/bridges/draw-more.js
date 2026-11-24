// Fifteen more bridge looks, one for each bridge in the world bible that the six first types did not match.
// Shapes are abstract: no real landmark, flag or religious symbol (art rule in the world bible).
// Each function draws into the four layers (shadow is drawn by drawBridge, then: supports, deck, rails).
// drawExtra returns a controller for a bridge that moves (the drawbridge), otherwise null.

import { DECK } from '../engine/bridgeSlots.js'
import { hexToNumber, mix } from '../engine/color.js'
import { archHole, pts, ribbon, stroke } from './draw.js'
import { WATERLINE, surfaceY } from './geometry.js'

export const EXTRA_TYPES = new Set([
  'moon-arch', 'lantern-wood', 'covered-wood-alpine', 'drawbridge', 'canal-step', 'ferry-dock', 'steel-arch-falls', 'cable-stayed-city',
  'grass-rope-andes', 'steel-truss-rail', 'log-forest', 'many-arch-stone', 'living-root', 'monsoon-causeway', 'lantern-boat',
])

const X0 = DECK.x
const X1 = DECK.x + DECK.width
const W = DECK.width
const BOTTOM = 960

const stoneBody = (type, thickness = 24) => {
  const top = pts(type).map(([x, y]) => [x, y + thickness])
  return [...top.flatMap(([x, y]) => [x, y]), X1 + 40, BOTTOM, X0 - 40, BOTTOM]
}

function lamp(g, x, y, c, r = 7) {
  g.ellipse(x, y, r, r * 1.3).fill(c.accent).stroke({ width: 2, color: c.ink })
  g.ellipse(x, y, r * 3, r * 3.4).fill({ color: c.accent, alpha: 0.2 })
}

// ---------- w1 ----------
function moonArch(L, c, palette) {
  const poly = stoneBody('moon-arch')
  const hole = archHole((X0 + X1) / 2, WATERLINE, W * 0.4, 118, BOTTOM - 20)
  L.supports.poly(poly).fill(c.main)
  L.supports.poly(hole).cut()
  L.supports.poly(poly).stroke({ width: 3, color: c.ink })
  L.supports.poly(hole).stroke({ width: 3, color: c.ink })
  // Its reflection completes the circle: a faint lower half in the water.
  L.shadow.ellipse((X0 + X1) / 2, WATERLINE + 2, W * 0.4, 118).stroke({ width: 3, color: c.light, alpha: 0.35 })
  const line = pts('moon-arch')
  ribbon(L.rails, line.map(([x, y]) => [x, y - 30]), 12, c.light, c.ink)
  for (let i = 0; i < 12; i++) {
    const x = X0 + 20 + i * ((W - 40) / 11)
    L.rails.rect(x - 3, surfaceY('moon-arch', x) - 30, 6, 30).fill(c.dark)
  }
  void palette
}

function lanternWood(L, c) {
  for (let i = 0; i < 8; i++) {
    const x = X0 + 30 + i * ((W - 60) / 7)
    L.supports.roundRect(x - 9, DECK.y + 28, 18, BOTTOM - DECK.y - 28, 5).fill(c.main).stroke({ width: 2.5, color: c.ink })
  }
  ribbon(L.rails, pts('lantern-wood').map(([x, y]) => [x, y - 36]), 8, c.main, c.ink)
  for (let i = 0; i < 8; i++) {
    const x = X0 + 20 + i * ((W - 40) / 7)
    L.rails.roundRect(x - 5, DECK.y - 90, 10, 92, 4).fill(c.dark).stroke({ width: 2, color: c.ink })
    lamp(L.rails, x, DECK.y - 100, c, 9)
  }
}

// ---------- w2 ----------
function coveredAlpine(L, c, palette) {
  for (const x of [X0 + 120, (X0 + X1) / 2, X1 - 120]) L.supports.roundRect(x - 40, DECK.y + 24, 80, BOTTOM - DECK.y, 6).fill(mix(palette.far, palette.shade, 0.4)).stroke({ width: 3, color: c.ink })
  const roofY = DECK.y - 215
  L.rails.poly([X0 - 60, roofY + 40, (X0 + X1) / 2, roofY - 22, X1 + 60, roofY + 40, X1 + 44, roofY + 58, (X0 + X1) / 2, roofY + 4, X0 - 44, roofY + 58]).fill(c.dark).stroke({ width: 3, color: c.ink })
  // Painted panels along the whole side, with window openings.
  const n = 14
  const pw = (W + 40) / n
  const cols = [c.accent, mix(palette.plank, '#ffffff', 0.1), mix(c.accent, palette.far, 0.5)]
  for (let i = 0; i < n; i++) {
    const x = X0 - 20 + i * pw
    L.rails.rect(x, roofY + 58, pw, DECK.y - roofY - 58 - 6).fill(cols[i % 3]).stroke({ width: 2, color: c.ink })
    if (i % 2 === 0) L.rails.roundRect(x + pw * 0.2, DECK.y - 120, pw * 0.6, 56, 6).fill(mix(c.ink, '#000000', 0.3)).stroke({ width: 2, color: c.ink })
    else L.rails.circle(x + pw / 2, roofY + 100, 9).fill(c.light).stroke({ width: 2, color: c.ink })
  }
  L.rails.rect(X0 - 30, DECK.y - 8, W + 60, 8).fill(c.main).stroke({ width: 2, color: c.ink })
  for (let i = 0; i < 6; i++) L.rails.roundRect(X0 + 40 + i * ((W - 120) / 5), DECK.y - 26, 40, 18, 3).fill(mix(c.accent, '#3b1a0a', 0.3)) // flower boxes
}

/** The drawbridge: two leaves hinged at the towers. setOpen(0..1) raises them. */
function drawbridge(PIXI, L, c, palette) {
  const stone = mix(palette.far, palette.shade, 0.4)
  for (const x of [X0 - 10, X1 + 10]) {
    L.supports.roundRect(x - 52, DECK.y - 190, 104, BOTTOM - DECK.y + 190, 6).fill(stone).stroke({ width: 3, color: c.ink })
    L.supports.rect(x - 64, DECK.y - 204, 128, 16).fill(c.light).stroke({ width: 3, color: c.ink })
    L.supports.roundRect(x - 12, DECK.y - 150, 24, 40, 12).fill(mix(c.ink, '#000000', 0.4)) // arrow slit-like window
  }
  const hingeL = { x: X0 + 40, y: DECK.y }
  const hingeR = { x: X1 - 40, y: DECK.y }
  const len = (hingeR.x - hingeL.x) / 2
  const make = (dir) => {
    const g = new PIXI.Graphics()
    const x0 = dir > 0 ? 0 : -len // a rectangle needs a positive width
    g.rect(x0, 0, len, 30).fill(c.dark).stroke({ width: 3, color: c.ink })
    g.rect(x0, -8, len, 10).fill(c.main).stroke({ width: 2, color: c.ink })
    for (let i = 1; i < 8; i++) g.moveTo(dir * len * (i / 8), 0).lineTo(dir * len * (i / 8), 30)
    g.stroke({ width: 2, color: c.ink, alpha: 0.5 })
    return g
  }
  const left = make(1)
  const right = make(-1)
  left.position.set(hingeL.x, hingeL.y)
  right.position.set(hingeR.x, hingeR.y)
  const host = L.deck.parent
  const at = host.getChildIndex(L.deck) + 1
  host.addChildAt(left, at)
  host.addChildAt(right, at + 1)
  // Chains from the tower tops to the leaf tips.
  const chains = new PIXI.Graphics()
  host.addChildAt(chains, at + 2)
  const setOpen = (u) => {
    const a = (u * 72 * Math.PI) / 180
    left.rotation = -a
    right.rotation = a
    chains.clear()
    for (const [tower, leaf, dir] of [[X0 - 10, left, 1], [X1 + 10, right, -1]]) {
      const tipX = leaf.x + Math.cos(leaf.rotation) * len * dir
      const tipY = leaf.y + Math.sin(leaf.rotation) * len * dir
      chains.moveTo(tower + dir * 36, DECK.y - 196).lineTo(tipX, tipY)
    }
    chains.stroke({ width: 3, color: c.ink })
  }
  setOpen(0)
  return {
    setOpen,
    destroy() {
      left.destroy()
      right.destroy()
      chains.destroy()
    },
  }
}

function canalStep(L, c, palette) {
  const poly = stoneBody('canal-step')
  const hole = archHole((X0 + X1) / 2, WATERLINE + 40, W * 0.22, 86, BOTTOM - 20)
  L.supports.poly(poly).fill(c.main)
  L.supports.poly(hole).cut()
  L.supports.poly(poly).stroke({ width: 3, color: c.ink })
  L.supports.poly(hole).stroke({ width: 3, color: c.ink })
  for (let y = DECK.y; y < BOTTOM; y += 18) L.supports.moveTo(X0 - 40, y).lineTo(X1 + 40, y)
  L.supports.stroke({ width: 1.5, color: c.dark, alpha: 0.4 })
  // Low parapet in steps, and a lamp post at each end.
  const line = pts('canal-step').map(([x, y]) => [x, y - 22])
  ribbon(L.rails, line, 10, c.light, c.ink)
  for (const x of [X0 - 14, X1 + 14]) {
    L.rails.rect(x - 4, DECK.y - 120, 8, 120).fill(c.dark)
    lamp(L.rails, x, DECK.y - 128, c, 8)
  }
  void palette
}

// ---------- w3 ----------
function ferryDock(L, c, palette) {
  for (let i = 0; i < 9; i++) {
    const x = X0 + 14 + i * ((W - 28) / 8)
    L.supports.roundRect(x - 9, DECK.y + 26, 18, BOTTOM - DECK.y - 26, 5).fill(c.main).stroke({ width: 2.5, color: c.ink })
  }
  // A small ferry tied at the dock, in front of the piles.
  const bx = X0 + W * 0.62
  const by = WATERLINE + 14
  L.deck.poly([bx - 150, by - 22, bx + 150, by - 22, bx + 118, by + 24, bx - 118, by + 24]).fill(mix(palette.accent, '#2a140a', 0.45)).stroke({ width: 3, color: c.ink })
  L.deck.rect(bx - 70, by - 64, 120, 42).fill(mix(palette.plank, '#000000', 0.2)).stroke({ width: 3, color: c.ink })
  L.deck.rect(bx - 56, by - 54, 28, 20).fill(0xf6cc7a)
  L.deck.rect(bx - 14, by - 54, 28, 20).fill(0xf6cc7a)
  lamp(L.rails, bx + 100, by - 54, c, 7)
  for (const x of [X0 + 40, X1 - 40]) L.rails.roundRect(x - 8, DECK.y - 34, 16, 36, 4).fill(c.dark).stroke({ width: 2, color: c.ink }) // bollards
  ribbon(L.rails, pts('ferry-dock').map(([x, y]) => [x, y - 6]), 4, c.light)
}

function steelArchFalls(L, c, palette) {
  const steel = mix(palette.far, '#ffffff', 0.15)
  for (const x of [X0 - 20, X1 + 20]) L.supports.roundRect(x - 30, DECK.y + 20, 60, BOTTOM - DECK.y, 6).fill(mix(palette.far, palette.shade, 0.5)).stroke({ width: 3, color: c.ink })
  const top = 190
  const arch = []
  for (let i = 0; i <= 40; i++) {
    const u = i / 40
    arch.push([X0 + u * W, surfaceY('steel-arch-falls', X0 + u * W) - 8 - (DECK.y - top - 8) * (1 - (2 * u - 1) ** 2)])
  }
  stroke(L.rails, arch, 16, c.ink)
  stroke(L.rails, arch, 9, steel)
  for (let i = 1; i < 22; i++) {
    const [x, y] = arch[Math.round((i / 22) * 40)]
    L.rails.moveTo(x, y + 4).lineTo(x, surfaceY('steel-arch-falls', x) - 4)
  }
  L.rails.stroke({ width: 3, color: c.ink })
  // Spray at the foot of the arch.
  for (let i = 0; i < 14; i++) L.shadow.ellipse(X1 - 60 + ((i * 41) % 160) - 60, WATERLINE + 4 - ((i * 13) % 30), 30 + (i % 4) * 8, 9).fill({ color: 0xffffff, alpha: 0.12 })
}

function cableStayed(L, c, palette) {
  const tx = X1 - 200
  const top = 170
  L.supports.roundRect(tx - 20, top, 40, BOTTOM - top, 6).fill(mix(palette.far, '#ffffff', 0.1)).stroke({ width: 3, color: c.ink })
  L.supports.roundRect(tx - 34, top - 10, 68, 20, 6).fill(c.light).stroke({ width: 3, color: c.ink })
  for (const x of [X0 + 40, X1 - 40]) L.supports.roundRect(x - 18, DECK.y + 24, 36, BOTTOM - DECK.y, 4).fill(c.main).stroke({ width: 2.5, color: c.ink })
  for (let i = 0; i < 12; i++) {
    const x = X0 + 30 + i * ((tx - X0 - 60) / 11)
    L.rails.moveTo(tx, top + 20 + i * 4).lineTo(x, DECK.y - 6)
  }
  for (let i = 0; i < 5; i++) L.rails.moveTo(tx, top + 20 + i * 4).lineTo(tx + 40 + i * 44, DECK.y - 6)
  L.rails.stroke({ width: 2.5, color: c.ink })
  ribbon(L.rails, pts('cable-stayed-city').map(([x, y]) => [x, y - 16]), 6, c.light, c.ink)
}

function grassRope(L, c) {
  const straw = mix('#c9a34a', c.ink, 0.15)
  for (const x of [X0 - 26, X1 + 26]) {
    for (let j = 0; j < 7; j++) L.supports.roundRect(x - 34 + (j % 2) * 8, DECK.y - 120 + j * 60, 68, 58, 8).fill(mix(c.main, '#ffffff', 0.05 * (j % 3))).stroke({ width: 3, color: c.ink })
    L.supports.rect(x - 34, DECK.y + 300, 68, BOTTOM - DECK.y - 300).fill(c.main).stroke({ width: 3, color: c.ink })
  }
  const line = pts('grass-rope-andes')
  for (const dy of [-82, -62]) {
    const hand = line.map(([x, y]) => [x, y + dy])
    stroke(L.rails, hand, 11, c.ink)
    stroke(L.rails, hand, 8, straw)
  }
  for (let i = 1; i < 24; i++) {
    const [x, y] = line[Math.floor((i / 24) * (line.length - 1))]
    L.rails.moveTo(x, y - 82).lineTo(x, y - 4)
    if (i % 2) L.rails.moveTo(x - 4, y - 70).lineTo(x - 8, y - 56).moveTo(x + 4, y - 70).lineTo(x + 8, y - 56) // grass tufts
  }
  L.rails.stroke({ width: 3, color: straw })
  stroke(L.rails, line.map(([x, y]) => [x, y + 36]), 9, straw)
}

function steelTruss(L, c, palette) {
  const steel = mix(palette.far, palette.shade, 0.55)
  for (const x of [X0 + 100, (X0 + X1) / 2, X1 - 100]) L.supports.roundRect(x - 34, DECK.y + 24, 68, BOTTOM - DECK.y, 4).fill(mix(palette.far, palette.shade, 0.35)).stroke({ width: 3, color: c.ink })
  const top = DECK.y - 130
  const n = 10
  const seg = (W + 40) / n
  L.rails.rect(X0 - 20, top, W + 40, 12).fill(steel).stroke({ width: 2, color: c.ink })
  for (let i = 0; i <= n; i++) L.rails.rect(X0 - 20 + i * seg - 5, top, 10, DECK.y - top).fill(steel).stroke({ width: 2, color: c.ink })
  for (let i = 0; i < n; i++) {
    const x = X0 - 20 + i * seg
    L.rails.moveTo(x, i % 2 ? top : DECK.y).lineTo(x + seg, i % 2 ? DECK.y : top)
  }
  L.rails.stroke({ width: 6, color: steel })
  // Railway: two rails and sleepers.
  for (let x = X0 - 24; x < X1 + 24; x += 26) L.deck.rect(x, DECK.y - 6, 14, 8).fill(mix(c.main, '#000000', 0.4))
  L.deck.rect(X0 - 24, DECK.y - 10, W + 48, 4).fill(c.light)
}

function logForest(L, c, palette) {
  const bark = mix(palette.plank, '#2a140a', 0.5)
  const line = pts('log-forest')
  ribbon(L.deck, line.map(([x, y]) => [x, y + 6]), 44, bark, c.ink)
  for (let x = X0 - 20; x < X1 + 20; x += 54) L.deck.moveTo(x, surfaceY('log-forest', x) + 14).lineTo(x + 18, surfaceY('log-forest', x) + 44)
  L.deck.stroke({ width: 2, color: c.ink, alpha: 0.5 })
  for (const x of [X0 - 30, X1 + 30]) L.supports.ellipse(x, DECK.y + 38, 54, 40).fill(bark).stroke({ width: 3, color: c.ink })
  // A rope hand line on stakes, and moss.
  for (let i = 0; i < 6; i++) {
    const x = X0 + i * (W / 5)
    L.rails.roundRect(x - 4, surfaceY('log-forest', x) - 64, 8, 66, 3).fill(c.dark)
  }
  stroke(L.rails, line.map(([x, y]) => [x, y - 58]), 6, mix('#c9a34a', c.ink, 0.3))
  for (let i = 0; i < 30; i++) L.deck.ellipse(X0 + ((i * 53) % W), surfaceY('log-forest', X0 + ((i * 53) % W)) + 8, 14, 5).fill({ color: 0x5e7f3e, alpha: 0.85 })
}

// ---------- w5 ----------
function manyArchTwoLevel(L, c, palette) {
  const poly = stoneBody('many-arch-stone', 80)
  const lowerN = 5
  const span = W / lowerN
  const holes = Array.from({ length: lowerN }, (_, i) => archHole(X0 + span * (i + 0.5), WATERLINE + 70, span * 0.36, 130, BOTTOM - 20))
  L.supports.poly(poly).fill(c.main)
  for (const h of holes) L.supports.poly(h).cut()
  L.supports.poly(poly).stroke({ width: 3, color: c.ink })
  for (const h of holes) L.supports.poly(h).stroke({ width: 3, color: c.ink })
  // Upper arcade: ten small openings in the band under the deck.
  const upper = 10
  const us = W / upper
  for (let i = 0; i < upper; i++) {
    const x = X0 + us * (i + 0.5)
    const y = surfaceY('many-arch-stone', x) + 78
    L.supports.poly(archHole(x, y, us * 0.3, 30, y + 4)).fill(mix(c.ink, '#000000', 0.3)).stroke({ width: 2, color: c.ink })
  }
  // Tea rooms: three small pavilions on the deck with lit windows.
  for (const f of [0.18, 0.5, 0.82]) {
    const x = X0 + W * f
    const y = surfaceY('many-arch-stone', x)
    L.rails.rect(x - 52, y - 70, 104, 70).fill(mix(palette.plank, c.dark, 0.2)).stroke({ width: 3, color: c.ink })
    L.rails.poly([x - 66, y - 70, x, y - 118, x + 66, y - 70]).fill(c.dark).stroke({ width: 3, color: c.ink })
    for (const dx of [-30, 14]) L.rails.roundRect(x + dx, y - 56, 18, 28, 8).fill(0xf6cc7a)
  }
}

function livingRoot(L, c, palette) {
  const root = mix('#6b4a2c', palette.shade, 0.25)
  const line = pts('living-root')
  ribbon(L.deck, line.map(([x, y]) => [x, y + 4]), 26, root, c.ink)
  // Two great trunks at the banks, roots that arch and twist across, and roots that hang to the water.
  for (const [x, dir] of [[X0 - 40, 1], [X1 + 40, -1]]) {
    L.supports.poly([x - 70, BOTTOM, x - 50, DECK.y - 30, x - 20, DECK.y - 220, x + 30, DECK.y - 220, x + 56, DECK.y - 20, x + 80, BOTTOM]).fill(root).stroke({ width: 3, color: c.ink })
    for (let k = 0; k < 4; k++) {
      L.supports.moveTo(x + dir * 20, DECK.y - 40 - k * 40).bezierCurveTo(x + dir * 120, DECK.y - 70 - k * 20, x + dir * 220, DECK.y + 10, x + dir * 300, DECK.y + 6 + k * 4)
    }
    L.supports.stroke({ width: 18, color: root, cap: 'round' })
  }
  for (const [off, w] of [[0, 12], [12, 8], [-14, 9]]) {
    const r = line.map(([x, y], i) => [x, y + 14 + off + Math.sin(i * 0.5 + off) * 9])
    stroke(L.rails, r, w, root)
    stroke(L.rails, r.map(([x, y]) => [x, y - 56 + off]), w * 0.7, mix(root, '#ffffff', 0.12))
  }
  for (let i = 0; i < 14; i++) {
    const x = X0 + 40 + i * ((W - 80) / 13)
    const y = surfaceY('living-root', x) + 28
    L.rails.moveTo(x, y).quadraticCurveTo(x + 10, y + 60, x - 4, y + 110 + (i % 3) * 24)
  }
  L.rails.stroke({ width: 6, color: root, cap: 'round' })
  for (let i = 0; i < 40; i++) L.rails.ellipse(X0 + ((i * 47) % W), surfaceY('living-root', X0 + ((i * 47) % W)) - 50 + ((i * 29) % 40), 11, 6).fill({ color: 0x2f6b3f, alpha: 0.9 })
}

function monsoonCauseway(L, c, palette) {
  const poly = stoneBody('monsoon-causeway', 20)
  const n = 7
  const span = (W + 80) / n
  const holes = Array.from({ length: n }, (_, i) => archHole(X0 - 40 + span * (i + 0.5), WATERLINE + 30, span * 0.3, 60, BOTTOM - 20))
  L.supports.poly(poly).fill(c.main)
  for (const h of holes) L.supports.poly(h).cut()
  L.supports.poly(poly).stroke({ width: 3, color: c.ink })
  for (const h of holes) L.supports.poly(h).stroke({ width: 3, color: c.ink })
  for (let x = X0 - 30; x < X1 + 30; x += 34) L.supports.moveTo(x, DECK.y + 20).lineTo(x, DECK.y + 56)
  L.supports.stroke({ width: 2, color: c.dark, alpha: 0.5 })
  // Water flowing over the low deck: pale sheets that fall into the river.
  for (let i = 0; i < 9; i++) {
    const x = X0 + 30 + i * ((W - 60) / 8)
    L.rails.roundRect(x - 26, DECK.y - 2, 52, 38, 10).fill({ color: palette.water ? hexToNumber(palette.water) : 0x2aa3a3, alpha: 0.35 })
    L.rails.roundRect(x - 18, DECK.y + 36, 36, 46, 12).fill({ color: 0xffffff, alpha: 0.18 })
  }
  for (const x of [X0 + 10, X1 - 10]) L.rails.roundRect(x - 7, DECK.y - 50, 14, 52, 4).fill(c.light).stroke({ width: 2, color: c.ink }) // marker posts for the water depth
}

function lanternBoat(L, c, palette) {
  const n = 7
  const bw = (W + 60) / n
  for (let i = 0; i < n; i++) {
    const x = X0 - 30 + bw * (i + 0.5)
    const y = surfaceY('lantern-boat', x) + 40
    L.supports.poly([x - bw * 0.46, y - 4, x + bw * 0.46, y - 4, x + bw * 0.32, y + 46, x - bw * 0.32, y + 46]).fill(mix(palette.accent, '#2a140a', 0.5)).stroke({ width: 3, color: c.ink })
    L.supports.rect(x - bw * 0.46, y - 8, bw * 0.92, 6).fill(c.light)
    L.rails.moveTo(x, y - 8).lineTo(x, y - 96)
    L.rails.stroke({ width: 4, color: c.dark })
    lamp(L.rails, x, y - 104, c, 9)
  }
  ribbon(L.rails, pts('lantern-boat').map(([x, y]) => [x, y - 30]), 4, c.main)
}

/** Draw one of the extra types. Returns a controller for a moving bridge, or null. */
export function drawExtra(PIXI, type, palette, layers, c) {
  const L = layers
  switch (type) {
    case 'moon-arch': return moonArch(L, c, palette) ?? null
    case 'lantern-wood': return lanternWood(L, c) ?? null
    case 'covered-wood-alpine': return coveredAlpine(L, c, palette) ?? null
    case 'drawbridge': return drawbridge(PIXI, L, c, palette)
    case 'canal-step': return canalStep(L, c, palette) ?? null
    case 'ferry-dock': return ferryDock(L, c, palette) ?? null
    case 'steel-arch-falls': return steelArchFalls(L, c, palette) ?? null
    case 'cable-stayed-city': return cableStayed(L, c, palette) ?? null
    case 'grass-rope-andes': return grassRope(L, c) ?? null
    case 'steel-truss-rail': return steelTruss(L, c, palette) ?? null
    case 'log-forest': return logForest(L, c, palette) ?? null
    case 'many-arch-stone': return manyArchTwoLevel(L, c, palette) ?? null
    case 'living-root': return livingRoot(L, c, palette) ?? null
    case 'monsoon-causeway': return monsoonCauseway(L, c, palette) ?? null
    case 'lantern-boat': return lanternBoat(L, c, palette) ?? null
    default: return null
  }
}
