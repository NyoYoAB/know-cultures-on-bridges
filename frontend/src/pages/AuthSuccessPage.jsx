import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../i18n/index.js'
import { useAuth } from '../hooks/useAuth.js'
import { takeReturnTo } from '../services/auth/authStorage.js'

// The wanted place is read once per fragment, so the second effect run (StrictMode) goes to the same place.
const target = new Map()

/** The backend sends the player here with #token=...&nonce=... Check the nonce, keep the token, remove the fragment. */
export default function AuthSuccessPage() {
  const { completeLogin } = useAuth()
  const navigate = useNavigate()
  // Read the fragment during the first render: the effect removes it, and StrictMode runs the effect twice.
  const hash = useRef(window.location.hash)

  useEffect(() => {
    // The token must not stay in the address bar or in the history.
    window.history.replaceState(null, '', window.location.pathname)
    // completeLogin handles each fragment once, so a second effect run (StrictMode) gets the same answer.
    const ok = completeLogin(hash.current)
    if (ok && !target.has(hash.current)) target.set(hash.current, takeReturnTo() ?? '/settings')
    navigate(ok ? target.get(hash.current) : '/auth/error', { replace: true })
  }, [completeLogin, navigate])

  return <p role="status">{t('auth.successTitle')}</p>
}
