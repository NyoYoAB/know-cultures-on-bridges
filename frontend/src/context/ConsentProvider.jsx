import { useCallback, useEffect, useMemo, useState } from 'react'
import { ConsentContext } from './consentContext.js'
import { NO_CHOICE, consentRecord, diagnosticsAllowed } from '../storage/consent.js'
import { loadConsent, saveConsent } from '../storage/index.js'
import { diagnostics } from '../services/diagnostics/instance.js'

const FLUSH_MS = 30000

/** Holds the diagnostics choice and switches the diagnostics service on or off with it. */
export function ConsentProvider({ children }) {
  const [consent, setConsent] = useState(NO_CHOICE)

  useEffect(() => {
    let cancelled = false
    loadConsent().then((c) => {
      if (cancelled) return
      setConsent(c)
      diagnostics.setEnabled(diagnosticsAllowed(c))
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Report uncaught errors, and send waiting events now and then and when the page is hidden. Only when allowed.
  useEffect(() => {
    if (!diagnosticsAllowed(consent)) return undefined
    const onError = (e) => diagnostics.reportError(e.error ?? e.message)
    const onRejection = (e) => diagnostics.reportError(e.reason)
    const onHide = () => {
      if (document.hidden) diagnostics.flush()
    }
    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)
    document.addEventListener('visibilitychange', onHide)
    const timer = setInterval(() => diagnostics.flush(), FLUSH_MS)
    return () => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
      document.removeEventListener('visibilitychange', onHide)
      clearInterval(timer)
    }
  }, [consent])

  const setDiagnostics = useCallback((choice) => {
    const record = consentRecord(choice)
    setConsent(record)
    diagnostics.setEnabled(choice === 'allow')
    return saveConsent(record)
  }, [])

  const value = useMemo(
    () => ({ consent, answered: consent.diagnostics !== null, diagnosticsOn: diagnosticsAllowed(consent), setDiagnostics }),
    [consent, setDiagnostics],
  )
  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>
}
