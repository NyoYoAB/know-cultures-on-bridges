import { t } from '../i18n/index.js'
import RelatedLinks from '../components/RelatedLinks.jsx'

// Real text comes from S-38 and the privacy screens in S-37.
export default function PrivacyPage() {
  return (
    <section data-testid="privacy-page">
      <h1>{t('privacy.title')}</h1>
      <p>{t('privacy.placeholder')}</p>
      <RelatedLinks />
    </section>
  )
}
