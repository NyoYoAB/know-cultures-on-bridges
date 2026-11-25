// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { RETURN_TTL_MS, clearReturnTo, setReturnTo, takeReturnTo } from './authStorage.js'

afterEach(() => localStorage.clear())

describe('return place after sign-in', () => {
  it('is read once', () => {
    setReturnTo('/settings/privacy')
    expect(takeReturnTo()).toBe('/settings/privacy')
    expect(takeReturnTo()).toBeNull()
  })
  it('ignores a path outside the allow-list', () => {
    setReturnTo('https://evil.test/')
    expect(takeReturnTo()).toBeNull()
    localStorage.setItem('kcb-return-to', '//evil.test')
    localStorage.setItem('kcb-return-to-at', String(Date.now()))
    expect(takeReturnTo()).toBeNull()
  })
  it('is gone after clearReturnTo (the player closed the sheet)', () => {
    setReturnTo('/settings/privacy')
    clearReturnTo()
    expect(takeReturnTo()).toBeNull()
  })
  it('expires after 10 minutes', () => {
    setReturnTo('/settings/privacy', 1000)
    expect(takeReturnTo(1000 + RETURN_TTL_MS + 1)).toBeNull()
    setReturnTo('/settings/privacy', 1000)
    expect(takeReturnTo(1000 + RETURN_TTL_MS)).toBe('/settings/privacy')
  })
  it('ignores a wish with no time stamp or a broken one', () => {
    localStorage.setItem('kcb-return-to', '/settings/privacy')
    expect(takeReturnTo()).toBeNull()
    localStorage.setItem('kcb-return-to', '/settings/privacy')
    localStorage.setItem('kcb-return-to-at', 'abc')
    expect(takeReturnTo()).toBeNull()
  })
})
