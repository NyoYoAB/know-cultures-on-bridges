import { describe, expect, it } from 'vitest'
import { buildErrorReport, buildEvent, cleanText } from './sanitize.js'

describe('cleanText', () => {
  it('removes query strings and fragments from URLs', () => {
    expect(cleanText('at https://app.example/auth/success#token=abc.def&nonce=1 failed', 500)).toBe('at https://app.example/auth/success failed')
    expect(cleanText('GET https://api.example/x?email=a@b.co 500', 500)).toBe('GET https://api.example/x 500')
  })
  it('removes tokens', () => {
    const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.c2lnbmF0dXJl'
    expect(cleanText(`bad ${jwt} here`, 500)).toBe('bad [token removed] here')
    expect(cleanText('Authorization: Bearer abc123.def', 500)).toContain('Bearer [removed]')
    expect(cleanText('key 0123456789abcdef0123456789abcdef01', 500)).toBe('key [removed]')
  })
  it('truncates', () => {
    expect(cleanText('word '.repeat(200), 300)).toHaveLength(300)
  })
})

describe('buildErrorReport', () => {
  it('has only the four fields and cleaned values', () => {
    const r = buildErrorReport(new Error('boom https://a.example/p?q=1'), { appVersion: '1.0.0', platform: 'web' })
    expect(Object.keys(r).sort()).toEqual(['appVersion', 'message', 'platform', 'stack'])
    expect(r.message).toBe('boom https://a.example/p')
  })
  it('keeps platform and appVersion inside what the server accepts', () => {
    const r = buildErrorReport('x', { appVersion: '1.2 beta/#3', platform: 'desktop' })
    expect(r.appVersion).toBe('1.2beta3')
    expect(r.platform).toBe('web')
    expect(buildErrorReport('x', { appVersion: '', platform: 'ios' })).toMatchObject({ appVersion: 'dev', platform: 'ios' })
  })
  it('accepts a plain string', () => {
    expect(buildErrorReport('oops').message).toBe('oops')
  })
})

describe('buildEvent', () => {
  it('allows only listed names and a level ID', () => {
    expect(buildEvent('level_complete', 'w1-l03')).toEqual({ name: 'level_complete', levelId: 'w1-l03' })
    expect(buildEvent('hint_used')).toEqual({ name: 'hint_used' })
    expect(buildEvent('page_view', 'w1-l03')).toBeNull()
    expect(buildEvent('level_start', 'user@example.com')).toEqual({ name: 'level_start' })
  })
})
