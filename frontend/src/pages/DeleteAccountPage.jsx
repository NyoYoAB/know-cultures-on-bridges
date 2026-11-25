import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { t } from '../i18n/index.js'
import { useAuth } from '../hooks/useAuth.js'
import { Button } from '../components/ui/index.js'
import { clearReturnTo, readToken, setReturnTo, takeReturnTo } from '../services/auth/authStorage.js'
import SignInSheet from '../features/account/SignInSheet.jsx'

/**
 * Public page: how to delete an account without the app (the URL goes into the Google Play Data safety form).
 * Anyone can read it. Deleting needs a sign-in, because only the owner may delete the account.
 */
export default function DeleteAccountPage() {
  const { signedIn } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const asked = useRef(false) // the player pressed Sign in on this page

  // Email sign-in finishes on this page. Google and Apple return through /auth/success, which reads the same wish.
  useEffect(() => {
    if (signedIn && asked.current) {
      takeReturnTo()
      navigate('/settings/privacy', { replace: true })
    }
  }, [signedIn, navigate])

  // The player closed the sheet: a later sign-in from another page must not come back here.
  // The token is saved before the sheet closes, so a finished email sign-in is not mistaken for giving up.
  function closeSheet() {
    if (!readToken()) {
      asked.current = false
      clearReturnTo()
    }
    setOpen(false)
  }

  function startSignIn() {
    asked.current = true
    setReturnTo('/settings/privacy')
    setOpen(true)
  }
  return (
    <section data-testid="delete-account-page">
      <h1>{t('delpage.title')}</h1>
      <p>{t('delpage.intro')}</p>

      <h2>{t('delpage.appTitle')}</h2>
      <ol>
        <li>{t('delpage.step1')}</li>
        <li>{t('delpage.step2')}</li>
        <li>{t('delpage.step3')}</li>
      </ol>

      <h2>{t('delpage.webTitle')}</h2>
      <p>{t('delpage.webBody')}</p>
      {signedIn ? (
        <p>
          <Link to="/settings/privacy" data-testid="delpage-to-delete">{t('delpage.toDelete')}</Link>
        </p>
      ) : (
        <>
          <Button variant="primary" onClick={startSignIn} data-testid="delpage-sign-in">
            {t('delpage.signIn')}
          </Button>
          <SignInSheet open={open} onClose={closeSheet} />
        </>
      )}

      <h2>{t('delpage.deletedTitle')}</h2>
      <ul>
        <li>{t('delpage.deleted1')}</li>
        <li>{t('delpage.deleted2')}</li>
      </ul>
      <h2>{t('delpage.staysTitle')}</h2>
      <ul>
        <li>{t('delpage.stays1')}</li>
        <li>{t('delpage.stays2')}</li>
        <li>{t('delpage.stays3')}</li>
      </ul>
      <p>
        <Link to="/privacy" data-testid="delpage-privacy">{t('delpage.privacy')}</Link>
      </p>
    </section>
  )
}
