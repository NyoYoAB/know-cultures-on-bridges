import { Link } from 'react-router-dom'
import { t } from '../i18n/index.js'
import DiagnosticsChoice from '../features/privacy/DiagnosticsChoice.jsx'
import DataSection from '../features/privacy/DataSection.jsx'

/** Privacy settings: diagnostics choice, your data, account deletion (NFR-03). */
export default function PrivacySettingsPage() {
  return (
    <section data-testid="privacy-settings-page">
      <h1>{t('privset.title')}</h1>
      <p>
        <Link to="/privacy">{t('privset.policy')}</Link>
      </p>
      <DiagnosticsChoice />
      <DataSection />
    </section>
  )
}
