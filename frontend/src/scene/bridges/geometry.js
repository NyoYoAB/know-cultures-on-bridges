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
      return 0
    case 'covered-wooden':
      return 0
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
