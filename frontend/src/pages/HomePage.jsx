import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { t } from '../i18n/index.js'
import { hasSeenAgeNotice, markAgeNoticeSeen } from '../storage/index.js'

export default function HomePage() {
  const [showNotice, setShowNotice] = useState(false)

  useEffect(() => {
    hasSeenAgeNotice().then((seen) => setShowNotice(!seen))
  }, [])

  function dismiss() {
    markAgeNoticeSeen()
    setShowNotice(false)
  }

  return (
    <section data-testid="home-page">
      <h1>{t('app.name')}</h1>
      <p>{t('home.tagline')}</p>
      <Link to="/worlds" data-testid="play-button">{t('home.play')}</Link>
      <p>{t('home.playHint')}</p>
      {showNotice && (
        <aside aria-labelledby="age-title" data-testid="age-notice">
          <h2 id="age-title">{t('age.title')}</h2>
          <p>{t('age.body')}</p>
          <button type="button" onClick={dismiss} data-testid="age-notice-ok">{t('age.ok')}</button>
        </aside>
      )}
    </section>
  )
}
