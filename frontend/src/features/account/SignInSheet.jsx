import { useState } from 'react'
import { Link } from 'react-router-dom'
import { t } from '../../i18n/index.js'
import { config } from '../../config/config.js'
import { useAuth } from '../../hooks/useAuth.js'
import { Button, Sheet } from '../../components/ui/index.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ERROR_TEXT = {
  'wrong-code': 'signin.wrongCode',
  'rate-limited': 'signin.rateLimited',
  invalid: 'signin.badEmail',
  unavailable: 'signin.emailUnavailable',
  error: 'signin.error',
}

/**
 * Sign-in sheet (FR-10). "Not now" is as easy as signing in: same size, same group.
 * The 13+ note and the privacy and terms links are always visible. No consent box is needed here:
 * the sheet collects no optional data and sends no marketing.
 */
export default function SignInSheet({ open, onClose }) {
  const { startLogin, startEmail, verifyEmail } = useAuth()
  const [step, setStep] = useState('choose') // choose | email | code
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // The server can switch email sign-in off (403). Then the button goes away for this visit.
  const [emailOff, setEmailOff] = useState(false)

  function close() {
    setStep('choose')
    setError('')
    setCode('')
    onClose()
  }

  async function sendCode(e) {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) return setError('signin.badEmail')
    setBusy(true)
    const r = await startEmail(email.trim())
    setBusy(false)
    if (r === 'sent') {
      setError('')
      setStep('code')
    } else if (r === 'unavailable') {
      setEmailOff(true)
      setStep('choose')
      setError('signin.emailUnavailable')
    } else setError(ERROR_TEXT[r])
  }

  async function checkCode(e) {
    e.preventDefault()
    setBusy(true)
    const r = await verifyEmail(email.trim(), code.trim())
    setBusy(false)
    if (r === 'ok') close()
    else setError(ERROR_TEXT[r])
  }

  return (
    <Sheet open={open} onClose={close} title={t('signin.title')}>
      <div data-testid="signin-sheet">
        {step === 'choose' && (
          <>
            <p>{t('signin.intro')}</p>
            {error && <p role="alert">{t(error)}</p>}
            <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <Button variant="primary" onClick={() => startLogin('google')} data-testid="signin-google">
                {t('signin.google')}
              </Button>
              {config.features.appleSignIn && (
                <Button variant="primary" onClick={() => startLogin('apple')} data-testid="signin-apple">
                  {t('signin.apple')}
                </Button>
              )}
              {config.features.emailSignIn && !emailOff && (
                <Button variant="primary" onClick={() => setStep('email')} data-testid="signin-email">
                  {t('signin.email')}
                </Button>
              )}
              <Button variant="primary" onClick={close} data-testid="signin-not-now">
                {t('signin.notNow')}
              </Button>
            </div>
          </>
        )}

        {step === 'email' && (
          <form onSubmit={sendCode} noValidate>
            <label>
              {t('signin.emailLabel')}
              <input
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="signin-email-input"
              />
            </label>
            {error && <p role="alert">{t(error)}</p>}
            <Button type="submit" variant="primary" busy={busy} data-testid="signin-send-code">
              {t('signin.emailSend')}
            </Button>
            <Button type="button" variant="primary" onClick={() => setStep('choose')}>
              {t('signin.back')}
            </Button>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={checkCode} noValidate>
            <p role="status">{t('signin.codeSent')}</p>
            <label>
              {t('signin.codeLabel')}
              <input
                type="text"
                name="code"
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                data-testid="signin-code-input"
              />
            </label>
            {error && <p role="alert">{t(error)}</p>}
            <Button type="submit" variant="primary" busy={busy} data-testid="signin-verify">
              {t('signin.codeVerify')}
            </Button>
            <Button type="button" variant="primary" onClick={() => setStep('email')}>
              {t('signin.back')}
            </Button>
          </form>
        )}

        <p>
          {t('signin.ageNote')}{' '}
          <Link to="/privacy" onClick={close}>
            {t('signin.privacyLink')}
          </Link>{' '}
          <Link to="/legal" onClick={close}>
            {t('signin.legalLink')}
          </Link>
        </p>
      </div>
    </Sheet>
  )
}
