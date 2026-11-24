import { useContext } from 'react'
import { ConsentContext } from '../context/consentContext.js'

/** { consent, answered, diagnosticsOn, setDiagnostics('allow' | 'no') } */
export function useConsent() {
  const ctx = useContext(ConsentContext)
  if (!ctx) throw new Error('useConsent must be used inside ConsentProvider')
  return ctx
}
