import { describe, expect, it } from 'vitest'
import { mergeProgress, recordCompletion, EMPTY_PROGRESS } from './progress.js'

const A = { levels: { 'w1-l01': { bestStars: 2, firstCompletedAt: '2026-02-01' } }, tutorialDone: false }
const B = {
  levels: {
    'w1-l01': { bestStars: 3, firstCompletedAt: '2026-03-01' },
    'w1-l02': { bestStars: 1, firstCompletedAt: '2026-03-02' },
  },
  tutorialDone: true,
}

describe('mergeProgress', () => {
  it('keeps max stars, min date, OR tutorial', () => {
    const m = mergeProgress(A, B)
    expect(m.levels['w1-l01']).toEqual({ bestStars: 3, firstCompletedAt: '2026-02-01' })
    expect(m.levels['w1-l02'].bestStars).toBe(1)
    expect(m.tutorialDone).toBe(true)
  })
  it('is commutative and idempotent', () => {
    expect(mergeProgress(A, B)).toEqual(mergeProgress(B, A))
    expect(mergeProgress(A, A)).toEqual(A)
  })
  it('compares mixed time formats as instants', () => {
    const x = { levels: { 'w1-l01': { bestStars: 1, firstCompletedAt: '2026-03-01T10:00:00+00:00' } }, tutorialDone: false }
    const y = { levels: { 'w1-l01': { bestStars: 1, firstCompletedAt: '2026-03-01T09:00:00Z' } }, tutorialDone: false }
    expect(mergeProgress(x, y).levels['w1-l01'].firstCompletedAt).toBe('2026-03-01T09:00:00Z')
    expect(mergeProgress(y, x)).toEqual(mergeProgress(x, y))
  })
  it('recordCompletion never lowers stars', () => {
    const p = recordCompletion(B, 'w1-l01', 1, '2026-04-01')
    expect(p.levels['w1-l01'].bestStars).toBe(3)
    expect(recordCompletion(EMPTY_PROGRESS, 'w1-l01', 2).levels['w1-l01'].bestStars).toBe(2)
  })
})

describe('server conversion', () => {
  it('round-trips', async () => {
    const { toServer, fromServer } = await import('./progress.js')
    expect(fromServer(toServer(B))).toEqual(B)
    expect(fromServer(null)).toEqual({ levels: {}, tutorialDone: false })
  })
})
