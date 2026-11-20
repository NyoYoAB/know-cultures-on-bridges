import { useEffect, useRef } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { SettingsProvider } from './context/SettingsProvider.jsx'
import { t } from './i18n/index.js'
import HomePage from './pages/HomePage.jsx'
import WorldMapPage from './pages/WorldMapPage.jsx'
import LevelPage from './pages/LevelPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import PrivacyPage from './pages/PrivacyPage.jsx'
import LegalPage from './pages/LegalPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

/** On each route change, move focus to the main region so keyboard and screen reader users start at the new page. */
function FocusOnNavigate() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    // Skip the first mount so the skip link stays the first tab stop on page load.
    if (first.current) {
      first.current = false
      return
    }
    document.getElementById('main')?.focus()
  }, [pathname])
  return null
}

function Shell() {
  return (
    <>
      <a href="#main" className="skip-link">{t('app.skipToContent')}</a>
      <nav aria-label={t('nav.label')}>
        <Link to="/">{t('nav.home')}</Link>
        <Link to="/worlds">{t('nav.worlds')}</Link>
        <Link to="/settings">{t('nav.settings')}</Link>
      </nav>
      <main id="main" tabIndex={-1}>
        <FocusOnNavigate />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/worlds" element={<WorldMapPage />} />
          <Route path="/level/:levelId" element={<LevelPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/legal" element={<LegalPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}

export default function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </SettingsProvider>
  )
}
