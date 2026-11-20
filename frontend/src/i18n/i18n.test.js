import { describe, expect, it } from 'vitest'
import { t } from './index.js'

describe('t', () => {
  it('fills placeholders', () => expect(t('level.title', { levelId: 'w1-l01' })).toBe('Level w1-l01'))
  it('returns the key when missing', () => expect(t('nope.key')).toBe('nope.key'))
})
