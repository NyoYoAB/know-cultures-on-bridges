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
const RETURN_KEY = 'kcb-return-to'
const RETURN_PATHS = ['/settings/privacy']

export function setReturnTo(path) {
  if (RETURN_PATHS.includes(path)) localStorage.setItem(RETURN_KEY, path)
}

/** Read the wanted place once and remove it. Anything outside the allow-list is ignored. */
export function takeReturnTo() {
  const path = localStorage.getItem(RETURN_KEY)
  localStorage.removeItem(RETURN_KEY)
  return RETURN_PATHS.includes(path) ? path : null
}
