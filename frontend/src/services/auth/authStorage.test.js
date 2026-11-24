// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { setReturnTo, takeReturnTo } from './authStorage.js'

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
    expect(takeReturnTo()).toBeNull()
  })
})
