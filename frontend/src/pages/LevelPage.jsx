import { useParams } from 'react-router-dom'
import { t } from '../i18n/index.js'

// Replaced by the level play page in S-24.
export default function LevelPage() {
  const { levelId } = useParams()
  return (
    <section data-testid="level-page">
      <h1>{t('level.title', { levelId })}</h1>
      <p>{t('level.placeholder')}</p>
    </section>
  )
}
