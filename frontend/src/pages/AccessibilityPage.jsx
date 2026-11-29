import { Link } from 'react-router-dom'
import { t } from '../i18n/index.js'

/** Public accessibility statement (WCAG 2.2 AA). The contact is an owner TODO. */
export default function AccessibilityPage() {
  return (
    <section data-testid="accessibility-page">
      <h1>{t('a11y.title')}</h1>
      <p>{t('a11y.target')}</p>
      <h2>{t('a11y.doTitle')}</h2>
      <ul>
        <li>{t('a11y.do1')}</li>
        <li>{t('a11y.do2')}</li>
        <li>{t('a11y.do3')}</li>
      </ul>
      <h2>{t('a11y.limitsTitle')}</h2>
      <ul>
        <li>{t('a11y.limit1')}</li>
        <li>{t('a11y.limit2')}</li>
        <li>{t('a11y.limit3')}</li>
      </ul>
      <p>{t('a11y.date')}</p>
      <p>{t('a11y.contact')}</p>
      <p>
        <Link to="/settings">{t('auth.toSettings')}</Link>
      </p>
    </section>
  )
}
