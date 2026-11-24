// The backend returns the session in the URL fragment: #token=...&nonce=... (never in the query,
// so it does not reach server logs). The app checks the nonce, then removes the fragment.

/** @param {string} hashOrUrl  A "#token=..." fragment, or a full URL that contains one. */
export function parseAuthFragment(hashOrUrl) {
  const i = hashOrUrl.indexOf('#')
  const params = new URLSearchParams(i >= 0 ? hashOrUrl.slice(i + 1) : hashOrUrl)
  return { token: params.get('token'), nonce: params.get('nonce') }
}

/**
 * Accept the login only when a token came back and the nonce is the one this device started.
 * @returns {{ ok: true, token: string } | { ok: false }}
 */
export function checkLogin(hashOrUrl, expectedNonce) {
  const { token, nonce } = parseAuthFragment(hashOrUrl)
  if (!token || !nonce || !expectedNonce || nonce !== expectedNonce) return { ok: false }
  return { ok: true, token }
}

/** True for a deep link or URL path that ends the login: ".../auth/success", ".../auth/error", ".../auth/deleted" or ".../auth/delete-error". */
export function loginResultOf(url) {
  const path = url.split('#')[0].split('?')[0]
  if (/\/(auth\/)?success$/.test(path)) return 'success'
  if (/\/(auth\/)?error$/.test(path)) return 'error'
  if (/\/(auth\/)?deleted$/.test(path)) return 'deleted'
  if (/\/(auth\/)?delete-error$/.test(path)) return 'delete-error'
  return null
}

/** The app accepts only deep links of its own scheme under /auth: <scheme>://auth/... */
export const isOwnAuthLink = (url, scheme) => url.startsWith(`${scheme}://auth/`)

/** The native deep-link handler lives outside the router. It asks the router to move with this window event: detail is the path. */
export const AUTH_NAV_EVENT = 'kcb-auth-nav'
