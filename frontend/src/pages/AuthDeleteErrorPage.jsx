import { Link } from 'react-router-dom'
import { t } from '../i18n/index.js'
import AppleDeleteStep from '../features/privacy/AppleDeleteStep.jsx'

/** The Apple step did not finish (cancelled, a different Apple ID, or expired). The account was KEPT. */
export default function AuthDeleteErrorPage() {
  return (
    <section data-testid="auth-delete-error-page">
      <h1>{t('delete.apple.errorTitle')}</h1>
      <AppleDeleteStep intro={t('delete.apple.errorBody')} />
      <Link to="/settings/privacy">{t('delete.apple.toPrivacy')}</Link>
    </section>
  )
}
