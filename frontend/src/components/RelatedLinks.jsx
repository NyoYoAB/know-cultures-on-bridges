import { Link } from 'react-router-dom'
import { t } from '../i18n/index.js'

/** Links to the public pages that belong with the privacy and legal texts. */
export default function RelatedLinks() {
  return (
    <nav aria-label={t('related.label')} data-testid="related-links">
      <ul>
        <li>
          <Link to="/delete-account">{t('delpage.link')}</Link>
        </li>
        <li>
          <Link to="/accessibility">{t('a11y.link')}</Link>
        </li>
      </ul>
    </nav>
  )
}
