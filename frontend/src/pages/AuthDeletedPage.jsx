import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { t } from '../i18n/index.js'
import { useAuth } from '../hooks/useAuth.js'
import { confirmAccountGone } from '../services/privacy/dataRights.js'

/** Apple sent the player back after deleting. The URL is not proof: only a 401 from the server with the old token confirms it. */
export default function AuthDeletedPage() {
  const { signOut } = useAuth()
  const [state, setState] = useState('checking') // 'checking' | 'done' | 'error'

  useEffect(() => {
    let live = true
    confirmAccountGone().then((gone) => {
      if (!live) return
      if (gone) signOut()
      setState(gone ? 'done' : 'error')
    })
    return () => {
      live = false
    }
  }, [signOut])

  if (state === 'checking') return <p role="status" data-testid="auth-deleted-checking">{t('delete.working')}</p>
  if (state === 'error') {
    return (
      <section data-testid="auth-deleted-error">
        <h1>{t('auth.errorTitle')}</h1>
        <p>{t('delete.error')}</p>
        <Link to="/settings/privacy">{t('delete.apple.toPrivacy')}</Link>
      </section>
    )
  }
  return (
    <section data-testid="auth-deleted-page">
      <h1>{t('delete.title')}</h1>
      <p role="status">{t('delete.done')}</p>
      <Link to="/">{t('nav.home')}</Link>
    </section>
  )
}
