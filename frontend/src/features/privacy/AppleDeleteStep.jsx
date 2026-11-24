import { useState } from 'react'
import { t } from '../../i18n/index.js'
import { useAuth } from '../../hooks/useAuth.js'
import { Button } from '../../components/ui/index.js'
import { deleteMyAccount, startAppleDeletion } from '../../services/privacy/dataRights.js'

/**
 * The Apple step of account deletion: the player signs in with Apple again so the server can revoke the Apple token.
 * "Delete without Apple" is the secondary choice. onDone runs after an account was deleted without Apple.
 * @param {{ onDone?: () => void, intro?: string }} props
 */
export default function AppleDeleteStep({ onDone, intro }) {
  const { signOut } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function continueWithApple() {
    setBusy(true)
    setError('')
    const r = await startAppleDeletion()
    if (r.ok) return // the page is leaving for Apple
    setBusy(false)
    if (r.reason === 'not-needed') return skip() // the server has no Apple identity to revoke
    setError(t(r.reason === 'rate-limited' ? 'delete.apple.rateLimited' : 'delete.apple.error'))
  }

  async function skip() {
    setBusy(true)
    setError('')
    const r = await deleteMyAccount({ skipApple: true })
    setBusy(false)
    if (r.ok || r.reason === 'auth') {
      signOut()
      setDone(true)
      onDone?.()
    } else setError(t('delete.error'))
  }

  if (done) {
    return (
      <div data-testid="apple-delete-done">
        <p role="status">{t('delete.done')}</p>
        <p>{t('delete.apple.skipNote')}</p>
      </div>
    )
  }

  return (
    <div data-testid="apple-delete-step">
      <p>{intro || t('delete.apple.body')}</p>
      {error && <p role="alert">{error}</p>}
      <p>
        <Button variant="primary" busy={busy} onClick={continueWithApple} data-testid="apple-continue">
          {t('delete.apple.continue')}
        </Button>
      </p>
      <p>
        <Button variant="secondary" busy={busy} onClick={skip} data-testid="apple-skip">
          {t('delete.apple.skip')}
        </Button>
      </p>
      <p>{t('delete.apple.skipNote')}</p>
    </div>
  )
}
