import { describe, expect, it } from 'vitest'
import { CONSENT_VERSION, NO_CHOICE, consentRecord, diagnosticsAllowed, normalizeConsent } from './consent.js'

describe('consent', () => {
  it('is off until the player chooses', () => {
    expect(diagnosticsAllowed(normalizeConsent(undefined))).toBe(false)
    expect(diagnosticsAllowed(NO_CHOICE)).toBe(false)
  })
  it('keeps a valid choice with its time', () => {
    const c = consentRecord('allow', '2026-01-01T00:00:00Z')
    expect(normalizeConsent(c)).toEqual(c)
    expect(diagnosticsAllowed(c)).toBe(true)
    expect(diagnosticsAllowed(consentRecord('no'))).toBe(false)
  })
  it('asks again when the text version changed or the data is bad', () => {
    expect(normalizeConsent({ diagnostics: 'allow', version: CONSENT_VERSION + 1 })).toEqual(NO_CHOICE)
    expect(normalizeConsent({ diagnostics: 'maybe', version: CONSENT_VERSION })).toEqual(NO_CHOICE)
  })
})
