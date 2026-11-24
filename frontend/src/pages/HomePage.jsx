import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { t } from '../i18n/index.js'
import { useConsent } from '../hooks/useConsent.js'
import DiagnosticsChoice from '../features/privacy/DiagnosticsChoice.jsx'
import { hasSeenAgeNotice, markAgeNoticeSeen } from '../storage/index.js'

export default function HomePage() {
  const [showNotice, setShowNotice] = useState(false)
  const { answered } = useConsent()
  // The card stays a moment after the choice, so the player sees that it was saved.
  const [chosenHere, setChosenHere] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  function onChosen() {
    setChosenHere(true)
    window.setTimeout(() => setDismissed(true), 2500)
  }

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
      {/* Asked once. Skipping it keeps diagnostics off. */}
      {!dismissed && !showNotice && (!answered || chosenHere) && <DiagnosticsChoice heading="h2" onChosen={onChosen} />}
    </section>
  )
}
