import { describe, expect, it } from 'vitest'
import { DRAWBRIDGE_BEAT_MS, DRAWBRIDGE_LIFT_MS, sentenceBeatMs } from './timing.js'

describe('sentenceBeatMs', () => {
  it('waits for the whole drawbridge lift', () => {
    expect(DRAWBRIDGE_LIFT_MS).toBe(4250)
    expect(sentenceBeatMs({ reducedMotion: false, lift: true })).toBe(DRAWBRIDGE_BEAT_MS)
    expect(DRAWBRIDGE_BEAT_MS).toBeGreaterThan(DRAWBRIDGE_LIFT_MS)
  })
  it('keeps the short beat for a bridge without a lift', () => {
    expect(sentenceBeatMs({ reducedMotion: false, lift: false })).toBe(900)
  })
  it('keeps the shortest beat for reduced motion, also with a lift', () => {
    expect(sentenceBeatMs({ reducedMotion: true, lift: true })).toBe(300)
  })
})
