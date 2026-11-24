// Clean an error report before it leaves the device (ADR-0008): no query strings, no tokens, short text.
const MAX_MESSAGE = 300
const MAX_STACK = 2000

/** Remove query strings and fragments from URLs inside a text. */
function stripUrls(text) {
  return text.replace(/(https?:\/\/[^\s?#)]+)[?#][^\s)]*/g, '$1')
}

/** Remove things that look like tokens (JWTs, long hex or base64 strings, Bearer values). */
function stripTokens(text) {
  return text
    .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [removed]')
    .replace(/eyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]*/g, '[token removed]')
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, '[removed]')
}

export function cleanText(value, max) {
  return stripTokens(stripUrls(String(value ?? ''))).slice(0, max)
}

/** The server accepts platform "web", "android" or "ios" only (S-34 contract). */
const PLATFORMS = ['web', 'android', 'ios']

/** The server allows letters, digits and . _ + - in appVersion (S-34 contract). */
function cleanVersion(value) {
  return String(value ?? '').replace(/[^A-Za-z0-9._+-]/g, '').slice(0, 32) || 'dev'
}

/** @param {{ message?: unknown, stack?: unknown }} err */
export function buildErrorReport(err, { appVersion = 'dev', platform = 'web' } = {}) {
  return {
    message: cleanText(err?.message ?? err, MAX_MESSAGE),
    stack: cleanText(err?.stack ?? '', MAX_STACK),
    appVersion: cleanVersion(appVersion),
    platform: PLATFORMS.includes(platform) ? platform : 'web',
  }
}

/** The events the server accepts (ADR-0008). */
export const EVENT_NAMES = ['level_start', 'level_complete', 'hint_used', 'tutorial_done']

/** An event is a name from the list and, at most, a level ID. Nothing else leaves the device. */
export function buildEvent(name, levelId) {
  if (!EVENT_NAMES.includes(name)) return null
  const event = { name }
  if (typeof levelId === 'string' && /^w[1-9]-l\d{2}$/.test(levelId)) event.levelId = levelId
  return event
}
