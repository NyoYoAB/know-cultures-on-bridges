import { describe, expect, it } from 'vitest'
import { DRAWBRIDGE_CAP_MS, DRAWBRIDGE_LIFT_MS, sentenceBeatMs } from './timing.js'

describe('sentenceBeatMs', () => {
  it('caps the wait for a lift above the whole lift, with room for a slow device', () => {
    expect(DRAWBRIDGE_LIFT_MS).toBe(4250)
    expect(sentenceBeatMs({ reducedMotion: false, lift: true })).toBe(DRAWBRIDGE_CAP_MS)
    expect(DRAWBRIDGE_CAP_MS).toBeGreaterThanOrEqual(2 * DRAWBRIDGE_LIFT_MS)
  })
  it('keeps the short beat for a bridge without a lift', () => {
    expect(sentenceBeatMs({ reducedMotion: false, lift: false })).toBe(900)
  })
  it('keeps the shortest beat for reduced motion, also with a lift', () => {
    expect(sentenceBeatMs({ reducedMotion: true, lift: true })).toBe(300)
  })
})
