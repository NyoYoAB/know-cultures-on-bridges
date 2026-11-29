import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, firstRunSettings, normalizeSettings } from './settings.js'

describe('settings', () => {
  it('turns reduced motion on at first run when the OS asks', () => {
    expect(firstRunSettings(true).reducedMotion).toBe(true)
    expect(firstRunSettings(false).reducedMotion).toBe(false)
  })
  it('drops invalid stored values', () => {
    const s = normalizeSettings({ textSize: 'huge', music: 'yes', quality: 'low', evil: 1 })
    expect(s).toEqual({ ...DEFAULT_SETTINGS, quality: 'low' })
  })
  it('handles non-objects', () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS)
  })
})
