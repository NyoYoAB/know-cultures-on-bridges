import { describe, expect, it } from 'vitest'
import { checkLogin, isOwnAuthLink, loginResultOf, parseAuthFragment } from './fragment.js'

describe('parseAuthFragment', () => {
  it('reads a fragment and a full deep link', () => {
    expect(parseAuthFragment('#token=a.b.c&nonce=n1')).toEqual({ token: 'a.b.c', nonce: 'n1' })
    expect(parseAuthFragment('kcb://auth/success#token=x&nonce=y')).toEqual({ token: 'x', nonce: 'y' })
    expect(parseAuthFragment('')).toEqual({ token: null, nonce: null })
  })
})

describe('checkLogin', () => {
  it('accepts a matching nonce', () => {
    expect(checkLogin('#token=t&nonce=n', 'n')).toEqual({ ok: true, token: 't' })
  })
  it('rejects a wrong, missing or unexpected nonce and a missing token', () => {
    expect(checkLogin('#token=t&nonce=other', 'n').ok).toBe(false)
    expect(checkLogin('#token=t', 'n').ok).toBe(false)
    expect(checkLogin('#token=t&nonce=n', null).ok).toBe(false)
    expect(checkLogin('#nonce=n', 'n').ok).toBe(false)
  })
})

describe('loginResultOf', () => {
  it('recognises the return paths', () => {
    expect(loginResultOf('https://app.example/auth/success#token=1')).toBe('success')
    expect(loginResultOf('kcb://auth/error')).toBe('error')
    expect(loginResultOf('kcb://x/success?y=1')).toBe('success')
    expect(loginResultOf('https://app.example/worlds')).toBeNull()
  })
})

describe('isOwnAuthLink', () => {
  it('accepts only the own scheme under /auth', () => {
    expect(isOwnAuthLink('com.example.knowcultures://auth/success#token=x', 'com.example.knowcultures')).toBe(true)
    expect(isOwnAuthLink('other.app://auth/success#token=x', 'com.example.knowcultures')).toBe(false)
    expect(isOwnAuthLink('com.example.knowcultures://level/1', 'com.example.knowcultures')).toBe(false)
  })
})
