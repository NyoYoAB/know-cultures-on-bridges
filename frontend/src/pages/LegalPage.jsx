import { t } from '../i18n/index.js'

export default function LegalPage() {
  return (
    <section data-testid="legal-page">
      <h1>{t('legal.title')}</h1>
      <p>{t('legal.placeholder')}</p>
    </section>
  )
}
