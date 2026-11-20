import { t } from '../i18n/index.js'

// Replaced by the world map and level select in S-25.
export default function WorldMapPage() {
  return (
    <section data-testid="level-select">
      <h1>{t('worlds.title')}</h1>
      <p>{t('worlds.placeholder')}</p>
    </section>
  )
}
