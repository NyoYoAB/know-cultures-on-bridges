import { describe, expect, it } from 'vitest'
import {
  answer, applyHint, bestStars, blockingLevel, buildGrid, choicesFor, conflictsWithVisible, createSession,
  crossingsOf, hintsLeft, isConnected, isUnlocked, knownLetters, nextOpenBlank, nextPlayable, readingOrder,
  shuffle, starsFor, visibleLetters, createRandom,
} from './index.js'
import { sampleLevel } from './fixtures.js'

describe('grid', () => {
  it('maps each crossing cell to the right letter index of both blanks', () => {
    const { crossings, cells } = buildGrid(sampleLevel())
    expect(crossings).toHaveLength(2)
    const teaBridge = crossings.find((c) => c.row === 1 && c.col === 5)
    expect(teaBridge).toBeDefined()
    const refs = Object.fromEntries([teaBridge.a, teaBridge.b].map((r) => [r.blankId, r.index]))
    expect(refs).toEqual({ b1: 1, b2: 5 })
    expect(cells.get('1,0').refs).toHaveLength(2)
    expect(cells.size).toBe(3 + 6 + 4 - 2)
  })

  it('returns the shared letters of filled crossings', () => {
    const level = sampleLevel()
    const { crossings } = buildGrid(level)
    expect(knownLetters(level, crossings, 'b2', { b1: 'tea' })).toEqual([null, null, null, null, null, 'e'])
    expect(knownLetters(level, crossings, 'b3', { b2: 'bridge' })).toEqual(['b', null, null, null])
    expect(crossingsOf(crossings, 'b2').map((x) => x.otherId)).toEqual(['b3', 'b1'])
    expect(() => knownLetters(level, crossings, 'zz', {})).toThrow()
  })

  it('detects whether the crossing graph is connected', () => {
    const level = sampleLevel()
    expect(isConnected(level, buildGrid(level).crossings)).toBe(true)
    level.blanks[0] = { ...level.blanks[0], col: 8 }
    expect(isConnected(level, buildGrid(level).crossings)).toBe(false)
    expect(isConnected({ blanks: [level.blanks[0]] }, [])).toBe(true)
  })
})

describe('choices', () => {
  it('is stable for one seed and differs between seeds', () => {
    const blank = sampleLevel().blanks[2]
    expect(choicesFor(blank, 42)).toEqual(choicesFor(blank, 42))
    const orders = new Set(Array.from({ length: 20 }, (_, s) => choicesFor(blank, s).join()))
    expect(orders.size).toBeGreaterThan(1)
    expect(choicesFor(blank, 42).slice().sort()).toEqual(blank.options.slice().sort())
  })

  it('leaves out options removed by hints and never changes the input', () => {
    const blank = sampleLevel().blanks[2]
    const before = blank.options.slice()
    expect(choicesFor(blank, 1, ['coat'])).not.toContain('coat')
    expect(blank.options).toEqual(before)
    expect(shuffle([1, 2, 3], createRandom(1))).toHaveLength(3)
  })
})

describe('stars', () => {
  it.each([
    [0, 0, 3], [1, 0, 2], [0, 1, 2], [1, 1, 2], [2, 0, 2], [2, 1, 1], [0, 3, 1], [5, 5, 1],
  ])('mistakes %i + hints %i gives %i stars', (m, h, s) => expect(starsFor(m, h)).toBe(s))

  it('refuses bad input and keeps the best result', () => {
    expect(() => starsFor(-1, 0)).toThrow(RangeError)
    expect(() => starsFor(0.5, 0)).toThrow(RangeError)
    expect(bestStars(3, 1)).toBe(3)
    expect(bestStars(1, 2)).toBe(2)
    expect(bestStars(undefined, 1)).toBe(1)
  })
})

describe('unlocks', () => {
  const levels = [
    { id: 'w2-l01', world: 'w2', order: 1 },
    { id: 'w1-l02', world: 'w1', order: 2 },
    { id: 'w1-l01', world: 'w1', order: 1 },
    { id: 'w10-l01', world: 'w10', order: 1 },
  ]
  it('opens only the next level in content order, across worlds', () => {
    expect(isUnlocked('w1-l01', levels, [])).toBe(true)
    expect(isUnlocked('w1-l02', levels, [])).toBe(false)
    expect(isUnlocked('w1-l02', levels, ['w1-l01'])).toBe(true)
    expect(isUnlocked('w2-l01', levels, new Set(['w1-l01']))).toBe(false)
    expect(isUnlocked('w2-l01', levels, ['w1-l01', 'w1-l02'])).toBe(true)
    expect(isUnlocked('w10-l01', levels, ['w2-l01'])).toBe(true)
    expect(isUnlocked('nope', levels, [])).toBe(false)
  })
  it('finds the next playable level and the blocking level', () => {
    expect(nextPlayable(levels, ['w1-l01']).id).toBe('w1-l02')
    expect(nextPlayable(levels, levels.map((l) => l.id))).toBeNull()
    expect(blockingLevel('w2-l01', levels, ['w1-l01']).id).toBe('w1-l02')
    expect(blockingLevel('w1-l02', levels, ['w1-l01'])).toBeNull()
  })
})

describe('session', () => {
  it('fills crossings on a correct answer and does not advance on a wrong one', () => {
    const level = sampleLevel()
    let s = createSession(level, 7)
    let r = answer(s, level, 'b1', 'toy')
    expect(r.result.outcome).toBe('wrong')
    expect(r.result.explanation).toMatch(/toy/i)
    expect(r.session.mistakes).toBe(1)
    expect(s.mistakes).toBe(0) // input not changed
    s = r.session
    expect(answer(s, level, 'b1', 'toy').result.outcome).toBe('ignored') // already tried: no second mistake
    r = answer(s, level, 'b2', 'bridge')
    expect(r.result.outcome).toBe('correct')
    expect(r.result.newlyKnown).toEqual(expect.arrayContaining([
      { blankId: 'b1', index: 1, letter: 'e' }, { blankId: 'b3', index: 0, letter: 'b' },
    ]))
    s = r.session
    expect(visibleLetters(s, level, 'b1')).toEqual([null, 'e', null])
    expect(conflictsWithVisible(s, level, 'b1', 'tie')).toBe(true) // FR-02
    expect(conflictsWithVisible(s, level, 'b1', 'tea')).toBe(false)
    expect(answer(s, level, 'b2', 'bridge').result.outcome).toBe('ignored')
    expect(answer(s, level, 'b1', 'cake').result.outcome).toBe('ignored')
  })

  it('completes the level and scores stars', () => {
    const level = sampleLevel()
    let s = createSession(level, 1)
    s = answer(s, level, 'b1', 'tie').session
    s = applyHint(s, level, 'b3').session
    s = answer(s, level, 'b1', 'tea').session
    s = answer(s, level, 'b2', 'bridge').session
    const r = answer(s, level, 'b3', 'boat')
    expect(r.result.complete).toBe(true)
    expect(r.result.stars).toBe(2)
    expect(r.session.complete).toBe(true)
    expect(nextOpenBlank(r.session, level)).toBeNull()
    expect(answer(r.session, level, 'b3', 'boat').result.outcome).toBe('ignored')
    expect(applyHint(r.session, level, 'b3').result).toEqual({ ok: false, reason: 'complete' })
  })

  it('gives 3 stars for a clean level', () => {
    const level = sampleLevel()
    let s = createSession(level, 1)
    let last
    for (const b of level.blanks) { last = answer(s, level, b.id, b.answer); s = last.session }
    expect(last.result.stars).toBe(3)
  })

  it('applies hints: remove one wrong option first, then reveal letters, then stop', () => {
    const level = sampleLevel()
    level.hints = 10
    let s = createSession(level, 3)
    let r = applyHint(s, level, 'b1')
    expect(r.result.ok && r.result.kind).toBe('remove-option')
    expect(['tie', 'toy']).toContain(r.result.option)
    expect(choicesFor(level.blanks[0], 3, r.session.removed.b1)).toHaveLength(2)
    expect(answer(r.session, level, 'b1', r.result.option).result.outcome).toBe('ignored')
    s = r.session
    for (const want of [0, 1, 2]) {
      r = applyHint(s, level, 'b1')
      expect(r.result).toEqual({ ok: true, kind: 'reveal-letter', index: want, letter: 'tea'[want] })
      s = r.session
    }
    r = applyHint(s, level, 'b1')
    expect(r.result).toEqual({ ok: false, reason: 'nothing-to-give' })
    expect(r.session.hintsUsed).toBe(4) // a hint that gives nothing does not count
    expect(hintsLeft(level, r.session)).toBe(6)
  })

  it('reveals only letters that are not known from crossings, and respects the hint limit', () => {
    const level = sampleLevel()
    level.hints = 2
    let s = createSession(level, 3)
    s = answer(s, level, 'b2', 'bridge').session // b1 now shows "e" at index 1
    s = answer(s, level, 'b1', 'tie').session // tried tie
    let r = applyHint(s, level, 'b1') // removes toy (only untried wrong option)
    expect(r.result).toEqual({ ok: true, kind: 'remove-option', option: 'toy' })
    r = applyHint(r.session, level, 'b1')
    expect(r.result).toEqual({ ok: true, kind: 'reveal-letter', index: 0, letter: 't' })
    expect(applyHint(r.session, level, 'b3').result).toEqual({ ok: false, reason: 'no-hints' })
    expect(applyHint(r.session, level, 'b2').result).toEqual({ ok: false, reason: 'blank-filled' })
    expect(visibleLetters(r.session, level, 'b1')).toEqual(['t', 'e', null])
  })

  it('reveals a letter at once when all wrong options are already tried', () => {
    const level = sampleLevel()
    let s = createSession(level, 3)
    s = answer(s, level, 'b1', 'tie').session
    s = answer(s, level, 'b1', 'toy').session
    expect(applyHint(s, level, 'b1').result.kind).toBe('reveal-letter')
  })

  it('walks blanks in reading order and guards against the wrong level', () => {
    const level = sampleLevel()
    expect(readingOrder(level)).toEqual(['b1', 'b2', 'b3'])
    let s = createSession(level, 1)
    expect(nextOpenBlank(s, level)).toBe('b1')
    s = answer(s, level, 'b1', 'tea').session
    expect(nextOpenBlank(s, level)).toBe('b2')
    expect(() => answer(s, { ...level, id: 'w1-l04' }, 'b1', 'tea')).toThrow(/session/)
    expect(() => answer(s, level, 'b9', 'tea')).toThrow(/unknown blank/)
    expect(JSON.parse(JSON.stringify(s))).toEqual(s) // saveable as JSON
  })
})
