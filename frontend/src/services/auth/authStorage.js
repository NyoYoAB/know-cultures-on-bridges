import { AUTH_STORAGE_KEY } from '../../utils/api.js'

// The session token and the login nonce live in localStorage (ADR-0005; a strict CSP lowers the XSS risk).
// The nonce is also kept here on the native app, because the system browser returns by deep link.
const NONCE_KEY = 'kcb-login-nonce'

export function readToken() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY))?.token || null
  } catch {
    return null
  }
}

export function saveToken(token) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token }))
}

export function clearToken() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}

/** Make a one-time nonce for a login and remember it until the login returns. */
export function newLoginNonce() {
  const nonce = crypto.randomUUID()
  localStorage.setItem(NONCE_KEY, nonce)
  return nonce
}

/** Read the stored nonce once and remove it, so a nonce cannot be used twice. */
export function takeLoginNonce() {
  const nonce = localStorage.getItem(NONCE_KEY)
  localStorage.removeItem(NONCE_KEY)
  return nonce
}

// After a sign-in the player normally lands on /settings. A page can ask for another place from a short allow-list.
// The wish expires, and a page clears it when the player gives up, so a later sign-in is not sent there by mistake.
// It stays in localStorage because the native app returns from the system browser into a fresh web view.
const RETURN_KEY = 'kcb-return-to'
const RETURN_PATHS = ['/settings/privacy']
export const RETURN_TTL_MS = 10 * 60 * 1000

export function setReturnTo(path, now = Date.now()) {
  if (RETURN_PATHS.includes(path)) localStorage.setItem(RETURN_KEY, JSON.stringify({ path, at: now }))
}

export function clearReturnTo() {
  localStorage.removeItem(RETURN_KEY)
}

/** Read the wanted place once and remove it. Anything outside the allow-list, or older than 10 minutes, is ignored. */
export function takeReturnTo(now = Date.now()) {
  let wish = null
  try {
    wish = JSON.parse(localStorage.getItem(RETURN_KEY))
  } catch {
    // a broken value is the same as no wish
  }
  clearReturnTo()
  if (!wish || !RETURN_PATHS.includes(wish.path)) return null
  if (typeof wish.at !== 'number' || now - wish.at > RETURN_TTL_MS || wish.at > now + 1000) return null
  return wish.path
}