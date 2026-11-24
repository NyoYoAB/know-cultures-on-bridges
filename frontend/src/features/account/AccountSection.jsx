import { useState } from 'react'
import { t } from '../../i18n/index.js'
import { useAuth } from '../../hooks/useAuth.js'
import { Button } from '../../components/ui/index.js'
import SignInSheet from './SignInSheet.jsx'

/** Account block for the settings page: guest or signed in, with sign-in and sign-out. */
export default function AccountSection() {
  const { signedIn, loginError, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  return (
    <section aria-labelledby="account-title" data-testid="account-section">
      <h2 id="account-title">{t('account.title')}</h2>
      {loginError && <p role="alert">{t('account.loginError')}</p>}
      {signedIn ? (
        <>
          <p>{t('account.signedIn')}</p>
          <Button variant="secondary" onClick={signOut} data-testid="sign-out-button">
            {t('account.signOut')}
          </Button>
          <p>{t('account.signOutNote')}</p>
        </>
      ) : (
        <>
          <p>{t('account.guest')}</p>
          <Button variant="primary" onClick={() => setOpen(true)} data-testid="sign-in-button">
            {t('account.signIn')}
          </Button>
          <SignInSheet open={open} onClose={() => setOpen(false)} />
        </>
      )}
    </section>
  )
}
