import { describe, expect, it } from 'vitest'
import { createSession } from '../../game/core/index.js'
import { sampleLevel } from '../../game/core/fixtures.js'
import { initLevelState, levelReducer } from './levelReducer.js'

const level = sampleLevel()
const start = () => initLevelState(level, createSession(level, 7))
const run = (s, ...actions) => actions.reduce((st, a) => levelReducer(st, { level, ...a }), s)

describe('levelReducer', () => {
  it('selects the first open blank in reading order at start', () => {
    expect(start().selected).toBe('b1')
  })

  it('a wrong word keeps the blank open, counts a mistake and gives the explanation', () => {
    const s = run(start(), { type: 'choose', word: 'tie' })
    expect(s.session.filled.b1).toBeUndefined()
    expect(s.session.mistakes).toBe(1)
    expect(s.feedback).toEqual({ kind: 'wrong', text: level.blanks[0].explain.tie })
    expect(s.event.type).toBe('wrong')
    expect(s.selected).toBe('b1')
  })

  it('a tried word is ignored the second time', () => {
    const once = run(start(), { type: 'choose', word: 'tie' })
    const twice = run(once, { type: 'choose', word: 'tie' })
    expect(twice).toBe(once)
  })

  it('a correct word fills, moves to the next blank and reports crossing letters', () => {
    const s = run(start(), { type: 'choose', word: 'tea' })
    expect(s.session.filled.b1).toBe('tea')
    expect(s.selected).toBe('b2')
    expect(s.event.type).toBe('correct')
    expect(s.event.newlyKnown).toEqual([{ blankId: 'b2', index: 5, letter: 'e' }])
  })

  it('completes the level with stars from mistakes and hints', () => {
    const s = run(start(), { type: 'choose', word: 'tea' }, { type: 'choose', word: 'bridge' }, { type: 'choose', word: 'boat' })
    expect(s.justCompleted).toBe(true)
    expect(s.stars).toBe(3)
    expect(s.event.type).toBe('complete')
    expect(s.selected).toBeNull()
  })

  it('a mistake lowers the stars', () => {
    const s = run(
      start(),
      { type: 'choose', word: 'tie' },
      { type: 'choose', word: 'tea' },
      { type: 'choose', word: 'bridge' },
      { type: 'choose', word: 'boat' },
    )
    expect(s.stars).toBe(2)
  })

  it('hints drop the counter and stop at zero with a message', () => {
    let s = start()
    for (let i = 0; i < level.hints; i++) s = run(s, { type: 'hint' })
    expect(s.session.hintsUsed).toBe(level.hints)
    expect(s.feedback.kind).toBe('hint')
    s = run(s, { type: 'hint' })
    expect(s.feedback.kind).toBe('no-hints')
    expect(s.session.hintsUsed).toBe(level.hints)
  })

  it('cannot select a filled blank; selecting clears feedback', () => {
    let s = run(start(), { type: 'choose', word: 'tea' })
    expect(run(s, { type: 'select', blankId: 'b1' })).toBe(s)
    s = run(start(), { type: 'choose', word: 'tie' }, { type: 'select', blankId: 'b3' })
    expect(s.selected).toBe('b3')
    expect(s.feedback).toBeNull()
  })

  it('restart starts a new session', () => {
    const s = run(start(), { type: 'choose', word: 'tie' }, { type: 'restart', seed: 9 })
    expect(s.session.mistakes).toBe(0)
    expect(s.session.seed).toBe(9)
    expect(s.event.type).toBe('restart')
  })

  it('load resumes a saved session with the same seed, fills and mistakes', () => {
    const played = run(start(), { type: 'choose', word: 'tie' }, { type: 'choose', word: 'tea' })
    const resumed = run(start(), { type: 'load', session: played.session })
    expect(resumed.session).toEqual(played.session)
    expect(resumed.selected).toBe('b2')
  })

  it('event ids grow so effects fire once per event', () => {
    const a = run(start(), { type: 'choose', word: 'tie' })
    const b = run(a, { type: 'choose', word: 'toy' })
    expect(b.event.id).toBeGreaterThan(a.event.id)
  })
})
