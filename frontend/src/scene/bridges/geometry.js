// Bridge geometry. Pure functions, no Pixi, tested in Node.
// All numbers are design px (space 1600 x 900). The deck runs from DECK.x to DECK.x + DECK.width.
// A "profile" gives the walking line of a bridge as an offset from the deck level (negative = up).

import { DECK } from '../engine/bridgeSlots.js'

export const WATERLINE = 600
export const PLANK_HEIGHT = 54
export const SENTENCE_HEIGHT = 80
export const SENTENCE_GAP = 12

// The list of engine types lives in game/core/bridges.js, so the content validator and the strict core
// typecheck can use it without importing scene code.
export { BRIDGE_TYPES } from '../../game/core/bridges.js'

const sq = (u) => 1 - (2 * u - 1) ** 2 // 0 at both ends, 1 in the middle

// Canal steps: 3 levels up and 3 down, each rise happens over a short ramp (a smooth step) so the slope stays gentle.
export const STEP = { height: 22, count: 3, ramp: 0.07 }
const smoothstep = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
/** Number of steps climbed at u (0 at the ends, STEP.count on the top). */
export function stepLevel(u) {
  const half = u < 0.5 ? u : 1 - u
  const span = 0.5 / (STEP.count + 0.5)
  let level = 0
  for (let i = 0; i < STEP.count; i++) level += smoothstep(span * (i + 0.5) - STEP.ramp / 2, span * (i + 0.5) + STEP.ramp / 2, half)
  return level
}

/** Walking line offset at u in 0..1 along the deck. 0 at both ends: the bridge joins level ground. */
export function profile(type, u) {
  const x = Math.min(1, Math.max(0, u))
  switch (type) {
    case 'stone-arch':
      return -86 * sq(x)
    case 'many-arched-stone':
      return -22 * sq(x)
    case 'rope':
      return 58 * sq(x)
    case 'suspension':
      return -12 * sq(x)
    case 'wooden-zigzag':
    case 'covered-wooden':
    case 'lantern-wood':
    case 'covered-wood-alpine':
    case 'drawbridge':
    case 'ferry-dock':
    case 'cable-stayed-city':
    case 'steel-truss-rail':
    case 'monsoon-causeway':
      return 0
    case 'moon-arch':
      return -120 * sq(x) // a high round arch
    case 'canal-step':
      return -STEP.height * stepLevel(x) // three steps up and three down, with short ramps so the character can walk
    case 'steel-arch-falls':
      return -10 * sq(x)
    case 'grass-rope-andes':
      return 74 * sq(x)
    case 'log-forest':
      return -10 * sq(x)
    case 'many-arch-stone':
      return -14 * sq(x)
    case 'living-root':
      return -30 * sq(x) + 5 * Math.sin(x * Math.PI * 6) * sq(x)
    case 'lantern-boat':
      return 6 * Math.sin(x * Math.PI * 8) * sq(x) ** 0.5 // boats bob a little
    default:
      throw new Error(`Unknown bridge type: ${type}`)
  }
}

/** Walking line y (design px) for any x. Outside the deck it stays level with the deck ends. */
export function surfaceY(type, x, deck = DECK) {
  return deck.y + profile(type, (x - deck.x) / deck.width)
}

/**
 * Anchor rectangles for a spec { type, slots: [{ id, kind, weight }] }, in design px (world space).
 * Slots run left to right along the deck in proportion to their weight.
 * A blank is a plank (its box sits on the walking line). A sentence is a box above the deck.
 */
export function layoutBridge(spec, deck = DECK) {
  const slots = spec?.slots ?? []
  const total = slots.reduce((s, c) => s + (c.weight ?? 1), 0) || 1
  const gap = 8
  const usable = deck.width - gap * Math.max(0, slots.length - 1)
  let x = deck.x
  return slots.map((s) => {
    const w = ((s.weight ?? 1) / total) * usable
    const kind = s.kind ?? 'blank'
    const left = surfaceY(spec.type, x, deck)
    const right = surfaceY(spec.type, x + w, deck)
    const top = Math.min(left, right)
    const rect =
      kind === 'sentence'
        ? { id: s.id, kind, x, y: top - SENTENCE_GAP - SENTENCE_HEIGHT - 8, width: w, height: SENTENCE_HEIGHT }
        : { id: s.id, kind, x, y: top, width: w, height: PLANK_HEIGHT + Math.abs(left - right) }
    x += w + gap
    return rect
  })
}

/** Heights of the parts, used by tests to check the bridge draws deck, rails, supports and shadow. */
export const LAYERS = ['shadow', 'supports', 'deck', 'rails']
