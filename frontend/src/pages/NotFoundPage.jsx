import { Link } from 'react-router-dom'
import { t } from '../i18n/index.js'

export default function NotFoundPage() {
  return (
    <section data-testid="not-found-page">
      <h1>{t('notFound.title')}</h1>
      <p>{t('notFound.body')}</p>
      <Link to="/">{t('notFound.home')}</Link>
    </section>
  )
}
