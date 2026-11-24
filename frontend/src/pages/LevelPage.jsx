import { Link, useParams } from 'react-router-dom'
import { t } from '../i18n/index.js'
import { useProgress } from '../hooks/useProgress.js'
import { getLevel, allLevels } from '../services/content/levels.js'
import { blockingLevel, isUnlocked } from '../game/core/index.js'
import LevelPlay from '../features/level/LevelPlay.jsx'
import NotFoundPage from './NotFoundPage.jsx'

/** Level route: checks that the level exists and is unlocked (FR-05), then plays it. */
export default function LevelPage() {
  const { levelId } = useParams()
  const { completed, ready } = useProgress()
  const level = getLevel(levelId)

  if (!level) return <NotFoundPage />
  if (!ready) return <p role="status">{t('loading')}</p>
  if (!isUnlocked(level.id, allLevels, completed)) {
    const blocker = blockingLevel(level.id, allLevels, completed)
    return (
      <section data-testid="level-locked">
        <h1>{t('level.lockedTitle')}</h1>
        <p>{t('level.lockedBody', { title: blocker?.title ?? '' })}</p>
        <Link to="/worlds">{t('level.toMap')}</Link>
      </section>
    )
  }
  // The key resets all play state when the player moves to another level.
  return <LevelPlay key={level.id} level={level} />
}
