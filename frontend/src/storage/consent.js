// Consent choices (GDPR-style, NFR-03). Diagnostics are OFF until the player says "Allow".
// The record keeps the choice, the version of the text the player saw, and the time. A new version asks again.
export const CONSENT_VERSION = 1

/** @typedef {{ diagnostics: 'allow' | 'no' | null, version: number, at: string | null }} Consent */

/** @returns {Consent} */
export const NO_CHOICE = { diagnostics: null, version: CONSENT_VERSION, at: null }

/** @returns {Consent} */
export function normalizeConsent(raw) {
  if (!raw || typeof raw !== 'object') return NO_CHOICE
  // A choice made for an older text no longer counts: the player is asked again.
  if (raw.version !== CONSENT_VERSION) return NO_CHOICE
  if (raw.diagnostics !== 'allow' && raw.diagnostics !== 'no') return NO_CHOICE
  return { diagnostics: raw.diagnostics, version: CONSENT_VERSION, at: typeof raw.at === 'string' ? raw.at : null }
}

/** @param {'allow' | 'no'} choice @returns {Consent} */
export function consentRecord(choice, now = new Date().toISOString()) {
  return { diagnostics: choice, version: CONSENT_VERSION, at: now }
}

export const diagnosticsAllowed = (consent) => consent.diagnostics === 'allow'
