import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext.js'
import { AUTH_EXPIRED_EVENT, apiFetch, apiUrl } from '../utils/api.js'
import { closeLoginPage, isNativeApp, onDeepLink, openLoginPage } from '../utils/native.js'
import { clearToken, newLoginNonce, readToken, saveToken, takeLoginNonce } from '../services/auth/authStorage.js'
import { config } from '../config/config.js'
import { AUTH_NAV_EVENT, checkLogin, isOwnAuthLink, loginResultOf } from '../services/auth/fragment.js'

// A login result is handled once per fragment, so a second render (StrictMode) does not use the nonce twice.
const handled = new Map()

const JSON_HEADERS = { 'Content-Type': 'application/json' }

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readToken())
  const [loginError, setLoginError] = useState(false)

  const signOut = useCallback(() => {
    clearToken()
    setToken(null)
  }, [])

  const completeLogin = useCallback((hashOrUrl) => {
    if (handled.has(hashOrUrl)) return handled.get(hashOrUrl)
    const result = checkLogin(hashOrUrl, takeLoginNonce())
    handled.set(hashOrUrl, result.ok)
    if (result.ok) {
      saveToken(result.token)
      setToken(result.token)
    } else {
      setLoginError(true)
    }
    return result.ok
  }, [])

  // The session ended on the server: sign out quietly. The player keeps playing as a guest with the local data.
  useEffect(() => {
    window.addEventListener(AUTH_EXPIRED_EVENT, signOut)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, signOut)
  }, [signOut])

  // Native app: the system browser returns by deep link.
  useEffect(() => {
    if (!isNativeApp()) return undefined
    return onDeepLink((url) => {
      if (!isOwnAuthLink(url, config.appScheme)) return
      const result = loginResultOf(url)
      if (!result) return
      closeLoginPage()
      if (result === 'success') completeLogin(url)
      else if (result === 'deleted' || result === 'delete-error') {
        // No token comes back. The router shows the result page, which checks the server.
        window.dispatchEvent(new CustomEvent(AUTH_NAV_EVENT, { detail: '/auth/' + result }))
      } else setLoginError(true)
    })
  }, [completeLogin])

  const startLogin = useCallback((provider) => {
    setLoginError(false)
    const nonce = newLoginNonce()
    const platform = isNativeApp() ? 'native' : 'web'
    return openLoginPage(apiUrl(`/api/auth/${provider}?nonce=${encodeURIComponent(nonce)}&platform=${platform}`))
  }, [])

  /** Ask for a code by email. Resolves to 'sent', 'invalid', 'unavailable' (403: switched off on the server), 'rate-limited' or 'error'. */
  const startEmail = useCallback(async (email) => {
    try {
      const res = await apiFetch(apiUrl('/api/auth/email/start'), { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ email }) })
      if (res.status === 202) return 'sent'
      if (res.status === 422) return 'invalid'
      if (res.status === 403) return 'unavailable'
      return res.status === 429 ? 'rate-limited' : 'error'
    } catch {
      return 'error'
    }
  }, [])

  /** Check the code. Resolves to 'ok', 'wrong-code', 'rate-limited' or 'error'. */
  const verifyEmail = useCallback(async (email, code) => {
    try {
      const res = await apiFetch(apiUrl('/api/auth/email/verify'), { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ email, code }) })
      if (res.status === 400) return 'wrong-code'
      if (res.status === 429) return 'rate-limited'
      if (!res.ok) return 'error'
      const { token: t } = await res.json()
      saveToken(t)
      setToken(t)
      return 'ok'
    } catch {
      return 'error'
    }
  }, [])

  const value = useMemo(
    () => ({
      signedIn: Boolean(token),
      loginError,
      clearLoginError: () => setLoginError(false),
      startLogin,
      completeLogin,
      startEmail,
      verifyEmail,
      signOut,
    }),
    [token, loginError, startLogin, completeLogin, startEmail, verifyEmail, signOut],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
