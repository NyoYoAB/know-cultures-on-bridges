import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { t } from '../i18n/index.js'
import { useProgress } from '../hooks/useProgress.js'
import { allLevels } from '../services/content/levels.js'
import { buildMap } from '../features/map/mapModel.js'
import { loadSeenWorlds, saveSeenWorlds } from '../storage/index.js'
import { Icon, Stars } from '../components/ui/index.js'
import '../features/map/map.css'

const STATE_LABEL = { done: 'worlds.stateDone', open: 'worlds.stateOpen', locked: 'worlds.stateLocked' }

/** World map and level select (FR-05, FR-06, FR-16). */
export default function WorldMapPage() {
  const { completed, bestStars, ready } = useProgress()
  const [message, setMessage] = useState('')
  const [seen, setSeen] = useState(null)
  const nextRef = useRef(null)

  const map = useMemo(() => buildMap(allLevels, completed, bestStars), [completed, bestStars])
  const unlockedKey = map.worlds.filter((w) => w.unlocked).map((w) => w.id).join(',')

  useEffect(() => {
    loadSeenWorlds().then(setSeen)
  }, [])

  // Worlds that opened since the last visit get a short reveal; then they count as seen.
  const fresh = seen === null ? [] : unlockedKey.split(',').filter((id) => id && id !== 'w1' && !seen.includes(id))
  useEffect(() => {
    if (seen === null || !ready) return
    const merged = [...new Set([...seen, ...unlockedKey.split(',').filter(Boolean)])]
    if (merged.length !== seen.length) saveSeenWorlds(merged)
  }, [seen, ready, unlockedKey])

  // The next playable level starts with focus.
  useEffect(() => {
    if (ready) nextRef.current?.focus()
  }, [ready, map.next])

  if (!ready) return <p role="status">{t('loading')}</p>

  return (
    <section data-testid="level-select">
      <h1>{t('worlds.title')}</h1>
      <p role="status" data-testid="map-message">{message}</p>
      {allLevels.length === 0 && <p>{t('worlds.empty')}</p>}
      {map.worlds.map((world) => (
        <section
          key={world.id}
          className="kc-map-world"
          data-testid={`world-${world.id}`}
          data-reveal={fresh.includes(world.id) ? 'new' : undefined}
          aria-labelledby={`${world.id}-title`}
        >
          <h2 id={`${world.id}-title`}>{t('worlds.world', { n: world.number })}: {t('world.' + world.id + '.name')}</h2>
          {fresh.includes(world.id) && <p role="status">{t('worlds.newWorld')}</p>}
          {world.comingSoon ? (
            <p>{t('worlds.comingSoon')}</p>
          ) : (
            <>
              <p>{t('worlds.progress', { done: world.doneCount, total: world.levels.length })}</p>
              {!world.unlocked && <p>{t('worlds.lockedWorld')}</p>}
              <ol className="kc-map-levels">
                {world.levels.map((lv) => {
                  const content = (
                    <>
                      <span className="kc-map-card__title">{t('worlds.levelLabel', { n: lv.order, title: lv.title })}</span>
                      <span className="kc-map-card__meta">
                        <span className="kc-map-card__state">
                          {lv.state === 'locked' && <Icon name="lock" size="1em" />}
                          {lv.state === 'done' && <Icon name="check" size="1em" />}
                          <span>{t(STATE_LABEL[lv.state])}</span>
                        </span>
                        {lv.state === 'done' && <Stars value={lv.stars} />}
                        {lv.id === map.next && <span className="kc-map-card__next">{t('worlds.next')}</span>}
                      </span>
                    </>
                  )
                  return (
                    <li key={lv.id}>
                      {lv.state === 'locked' ? (
                        <button
                          type="button"
                          className="kc-map-card"
                          aria-disabled="true"
                          data-testid={`level-card-${lv.id}`}
                          data-state="locked"
                          onClick={() => setMessage(t('worlds.lockedMessage', { title: lv.blockedBy ?? '' }))}
                        >
                          {content}
                        </button>
                      ) : (
                        <Link
                          to={`/level/${lv.id}`}
                          className="kc-map-card"
                          ref={lv.id === map.next ? nextRef : undefined}
                          data-testid={`level-card-${lv.id}`}
                          data-state={lv.state}
                          onClick={() => setMessage('')}
                        >
                          {content}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ol>
            </>
          )}
        </section>
      ))}
    </section>
  )
}
