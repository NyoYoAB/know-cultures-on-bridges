import { describe, expect, it } from 'vitest'
import { answer, createSession } from '../../game/core/index.js'
import { sampleLevel } from '../../game/core/fixtures.js'
import { drawbridgeDone } from './viewModel.js'

// A level whose first sentence has a drawbridge. The sample level is cloned, so the shared fixture is not changed.
const withBridge = (kind) => {
  const level = sampleLevel()
  level.sentences = level.sentences.map((s, i) => (i === 0 ? { ...s, bridge: kind } : s))
  return level
}
const blanksOf = (s) => [...s.text.matchAll(/\{(b\d+)\}/g)].map((m) => m[1])

describe('drawbridgeDone (S-drawbridge)', () => {
  it('is false for a sentence that is not a drawbridge, even when it is complete', () => {
    const level = withBridge('rope')
    let session = createSession(level, 3)
    for (const id of blanksOf(level.sentences[0])) session = answer(session, level, id, level.blanks.find((b) => b.id === id).answer).session
    expect(drawbridgeDone(level, session, level.sentences[0].id)).toBe(false)
  })

  it('is false while a blank of the drawbridge sentence is open, true when all are filled', () => {
    const level = withBridge('drawbridge')
    const ids = blanksOf(level.sentences[0])
    let session = createSession(level, 3)
    expect(drawbridgeDone(level, session, level.sentences[0].id)).toBe(false)
    ids.forEach((id, i) => {
      session = answer(session, level, id, level.blanks.find((b) => b.id === id).answer).session
      expect(drawbridgeDone(level, session, level.sentences[0].id)).toBe(i === ids.length - 1)
    })
  })

  it('is false for an unknown sentence id and for a wrong answer', () => {
    const level = withBridge('drawbridge')
    const session = createSession(level, 3)
    expect(drawbridgeDone(level, session, 'nope')).toBe(false)
    const id = blanksOf(level.sentences[0])[0]
    const wrong = answer(session, level, id, '__wrong__').session
    expect(drawbridgeDone(level, wrong, level.sentences[0].id)).toBe(false)
  })
})
