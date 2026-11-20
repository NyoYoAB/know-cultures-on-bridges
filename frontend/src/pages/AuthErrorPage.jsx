import { Link } from 'react-router-dom'
import { t } from '../i18n/index.js'

/** The backend sends failed logins here with no detail. The text is fixed. */
export default function AuthErrorPage() {
  return (
    <section data-testid="auth-error-page">
      <h1>{t('auth.errorTitle')}</h1>
      <p>{t('auth.errorBody')}</p>
      <Link to="/settings">{t('auth.toSettings')}</Link>
    </section>
  )
}
