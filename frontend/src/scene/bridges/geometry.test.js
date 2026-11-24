import { describe, expect, it } from 'vitest'
import { DECK } from '../engine/bridgeSlots.js'
import { BRIDGE_TYPES, LAYERS, PLANK_HEIGHT, STEP, layoutBridge, profile, stepLevel, surfaceY } from './geometry.js'

const SPEC = {
  slots: [
    { id: 's1', kind: 'sentence', weight: 3 },
    { id: 'b1', kind: 'blank', weight: 1 },
    { id: 'b2', kind: 'blank', weight: 1.5 },
    { id: 'b3', kind: 'blank', weight: 1 },
  ],
}

describe('bridge types', () => {
  it('has the six first types and one type for each other bridge in the world bible', () => {
    expect(BRIDGE_TYPES.slice(0, 6)).toEqual(['stone-arch', 'wooden-zigzag', 'rope', 'suspension', 'covered-wooden', 'many-arched-stone'])
    const bible = ['moon-arch', 'zigzag-wood', 'lantern-wood', 'covered-wind-rain', 'stone-arch-roman', 'covered-wood-alpine', 'drawbridge', 'canal-step', 'rope-gorge', 'ferry-dock', 'steel-arch-falls', 'cable-stayed-city', 'grass-rope-andes', 'suspension-fog', 'steel-truss-rail', 'log-forest', 'many-arch-stone', 'living-root', 'monsoon-causeway', 'lantern-boat']
    // Ids that have their own type are in the list; the others use a first-six type through the content map.
    for (const id of ['moon-arch', 'lantern-wood', 'covered-wood-alpine', 'drawbridge', 'canal-step', 'ferry-dock', 'steel-arch-falls', 'cable-stayed-city', 'grass-rope-andes', 'steel-truss-rail', 'log-forest', 'many-arch-stone', 'living-root', 'monsoon-causeway', 'lantern-boat']) expect(BRIDGE_TYPES).toContain(id)
    expect(bible).toHaveLength(20)
    expect(new Set(BRIDGE_TYPES).size).toBe(BRIDGE_TYPES.length)
  })
  it('climbs the canal steps in three rises and walks down again', () => {
    const levels = []
    for (let u = 0; u <= 1; u += 0.01) levels.push(Math.round(stepLevel(u) * 10) / 10)
    expect(Math.max(...levels)).toBeCloseTo(STEP.count, 0)
    expect(stepLevel(0)).toBeCloseTo(0)
    expect(stepLevel(1)).toBeCloseTo(0)
    expect(stepLevel(0.5)).toBeCloseTo(STEP.count, 1)
    expect(surfaceY('canal-step', DECK.x + DECK.width / 2)).toBeCloseTo(DECK.y - STEP.height * STEP.count, 0)
  })
  it('gives the moon arch the highest rise and the grass rope the deepest sag', () => {
    expect(profile('moon-arch', 0.5)).toBeLessThan(profile('stone-arch', 0.5))
    expect(profile('grass-rope-andes', 0.5)).toBeGreaterThan(profile('rope', 0.5))
  })
  it('keeps the drawbridge flat when closed', () => expect(profile('drawbridge', 0.5)).toBe(0))
  it('draws deck, rails, supports and shadow layers', () => {
    expect(LAYERS).toEqual(['shadow', 'supports', 'deck', 'rails'])
  })
  it('rejects an unknown type', () => expect(() => profile('tunnel', 0.5)).toThrow(/Unknown bridge type/))
  for (const type of BRIDGE_TYPES) {
    it(`${type}: joins level ground at both ends and stays finite`, () => {
      expect(profile(type, 0)).toBeCloseTo(0, 6)
      expect(profile(type, 1)).toBeCloseTo(0, 6)
      for (let u = -0.2; u <= 1.2; u += 0.05) expect(Number.isFinite(profile(type, u))).toBe(true)
    })
    it(`${type}: keeps the walking line smooth (no jump bigger than 6 px per 10 px)`, () => {
      let prev = surfaceY(type, DECK.x)
      for (let x = DECK.x + 10; x <= DECK.x + DECK.width; x += 10) {
        const y = surfaceY(type, x)
        expect(Math.abs(y - prev)).toBeLessThan(6)
        prev = y
      }
    })
    it(`${type}: gives anchors for the sentence and each blank, inside the deck`, () => {
      const rects = layoutBridge({ ...SPEC, type })
      expect(rects.map((r) => r.id)).toEqual(['s1', 'b1', 'b2', 'b3'])
      for (const r of rects) {
        expect(r.x).toBeGreaterThanOrEqual(DECK.x - 0.001)
        expect(r.x + r.width).toBeLessThanOrEqual(DECK.x + DECK.width + 0.001)
        expect(r.width).toBeGreaterThan(20)
      }
      for (let i = 1; i < rects.length; i++) expect(rects[i].x).toBeGreaterThan(rects[i - 1].x + rects[i - 1].width - 0.001)
    })
  }
  it('arch rises, rope sags, and the many-arched bridge has a gentle hump', () => {
    expect(profile('stone-arch', 0.5)).toBeLessThan(-60)
    expect(profile('rope', 0.5)).toBeGreaterThan(40)
    expect(profile('many-arched-stone', 0.5)).toBeLessThan(0)
    expect(profile('many-arched-stone', 0.5)).toBeGreaterThan(profile('stone-arch', 0.5))
    expect(profile('wooden-zigzag', 0.5)).toBe(0)
  })
  it('puts a sentence above the walking line and a plank on it', () => {
    for (const type of BRIDGE_TYPES) {
      const rects = layoutBridge({ ...SPEC, type })
      const sentence = rects[0]
      const plank = rects[2]
      expect(sentence.y + sentence.height).toBeLessThan(plank.y)
      expect(plank.height).toBeGreaterThanOrEqual(PLANK_HEIGHT)
    }
  })
  it('follows the slope: a plank on an arch flank is taller than a flat plank', () => {
    const flank = layoutBridge({ type: 'stone-arch', slots: [{ id: 'a', weight: 1 }, { id: 'b', weight: 1 }, { id: 'c', weight: 1 }] })
    const flat = layoutBridge({ type: 'wooden-zigzag', slots: [{ id: 'a', weight: 1 }, { id: 'b', weight: 1 }, { id: 'c', weight: 1 }] })
    expect(flank[0].height).toBeGreaterThan(flat[0].height)
  })
  it('lays out blanks only when there are no sentences, and nothing for no slots', () => {
    expect(layoutBridge({ type: 'rope', slots: [] })).toEqual([])
    expect(layoutBridge({ type: 'rope' })).toEqual([])
  })
})
