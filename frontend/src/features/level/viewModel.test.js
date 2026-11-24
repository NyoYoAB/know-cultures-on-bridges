import { describe, expect, it } from 'vitest'
import { answer, createSession } from '../../game/core/index.js'
import { sampleLevel } from '../../game/core/fixtures.js'
import { blankViews, bridgeSpec, mapView, sentenceOf, trayView } from './viewModel.js'

const level = sampleLevel()
const fresh = () => createSession(level, 3)

describe('blankViews', () => {
  it('numbers blanks in reading order and lists crossings', () => {
    const v = blankViews(level, fresh())
    expect(v.map((b) => [b.id, b.n, b.of])).toEqual([['b1', 1, 3], ['b2', 2, 3], ['b3', 3, 3]])
    const b2 = v.find((b) => b.id === 'b2')
    expect(b2.length).toBe(6)
    expect(b2.crossesWith).toEqual([1, 3])
    expect(b2.status).toBe('empty')
  })

  it('shows crossing letters after a correct answer and marks status', () => {
    const { session } = answer(fresh(), level, 'b1', 'tea')
    const v = blankViews(level, session)
    expect(v.find((b) => b.id === 'b1')).toMatchObject({ filledWord: 'tea', status: 'filled' })
    expect(v.find((b) => b.id === 'b2').letters[5]).toBe('e')
    const wrong = answer(fresh(), level, 'b1', 'tie').session
    expect(blankViews(level, wrong)[0].status).toBe('wrong')
  })
})

describe('mapView', () => {
  it('has crossing cells and reveals letters when known', () => {
    const empty = mapView(level, fresh())
    expect(empty.cells.some((c) => c.crossing)).toBe(true)
    expect(empty.cells.every((c) => c.letter === '')).toBe(true)
    const { session } = answer(fresh(), level, 'b2', 'bridge')
    expect(mapView(level, session).cells.filter((c) => c.letter).length).toBeGreaterThanOrEqual(6)
  })
})

describe('trayView', () => {
  it('shows the last wrong word as wrong and earlier tried words struck out', () => {
    let s = answer(fresh(), level, 'b1', 'tie').session
    s = answer(s, level, 'b1', 'toy').session
    const t = trayView(level, s, 'b1', 'toy', 'wrong')
    expect(t.value).toBe('toy')
    expect(t.result).toBe('wrong')
    expect(t.tried).toEqual(['tie'])
    expect(t.removed).toEqual([])
    expect([...t.options].sort()).toEqual(['tea', 'tie', 'toy'])
  })
  it('returns null for an unknown blank', () => {
    expect(trayView(level, fresh(), 'zz', null, null)).toBeNull()
  })
})

describe('bridge helpers', () => {
  it('maps a bible bridge id to an engine type', () => {
    // Since F-23 (#97) moon-arch is its own engine type; mapped ids such as covered-wind-rain still map.
    expect(bridgeSpec({ id: 's1', text: 'A {b1}.', bridge: 'moon-arch' }).type).toBe('moon-arch')
    expect(bridgeSpec({ id: 's1', text: 'A {b1}.', bridge: 'covered-wind-rain' }).type).toBe('covered-wooden')
    expect(bridgeSpec({ id: 's1', text: 'A {b1}.', bridge: 'rope' }).type).toBe('rope')
  })

  it('finds the sentence and builds the plank slots', () => {
    const s = sentenceOf(level, 'b2')
    expect(s.id).toBe('s2')
    expect(bridgeSpec(s)).toEqual({
      type: 'stone-arch',
      slots: [{ id: 's2', kind: 'sentence', weight: 3 }, { id: 'b2', kind: 'blank', weight: 1 }],
    })
  })
})
