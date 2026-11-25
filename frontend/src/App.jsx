import { lazy, Suspense, useEffect, useRef } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AudioProvider } from './context/AudioProvider.jsx'
import { ConsentProvider } from './context/ConsentProvider.jsx'
import { AuthProvider } from './context/AuthProvider.jsx'
import { SyncProvider } from './context/SyncProvider.jsx'
import { ProgressProvider } from './context/ProgressProvider.jsx'
import { SettingsProvider } from './context/SettingsProvider.jsx'
import { t } from './i18n/index.js'
import HomePage from './pages/HomePage.jsx'
import WorldMapPage from './pages/WorldMapPage.jsx'
import LevelPage from './pages/LevelPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import PrivacyPage from './pages/PrivacyPage.jsx'
import LegalPage from './pages/LegalPage.jsx'
import AuthSuccessPage from './pages/AuthSuccessPage.jsx'
import AuthErrorPage from './pages/AuthErrorPage.jsx'
import PrivacySettingsPage from './pages/PrivacySettingsPage.jsx'
import UpdatePrompt from './features/pwa/UpdatePrompt.jsx'
import AuthDeletedPage from './pages/AuthDeletedPage.jsx'
import AuthDeleteErrorPage from './pages/AuthDeleteErrorPage.jsx'
import { AUTH_NAV_EVENT } from './services/auth/fragment.js'
import DeleteAccountPage from './pages/DeleteAccountPage.jsx'
import AccessibilityPage from './pages/AccessibilityPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// Dev only: every UI kit component on one page. Not in production builds.
const UiKitDemo = import.meta.env.DEV ? lazy(() => import('./components/ui/UiKitDemo.jsx')) : null

/** On each route change, move focus to the main region so keyboard and screen reader users start at the new page. */
function FocusOnNavigate() {
  const { pathname } = useLocation()
  const last = useRef(pathname)
  useEffect(() => {
    // Move focus only when the path changes. A ref that holds the last path also
    // survives the double effect run of StrictMode, so the skip link stays the first tab stop on load.
    if (last.current === pathname) return
    last.current = pathname
    document.getElementById('main')?.focus()
  }, [pathname])
  return null
}

/** The native deep-link handler is outside the router. It sends a window event, and this moves to the page. */
function AuthDeepLinkNavigator() {
  const navigate = useNavigate()
  useEffect(() => {
    const go = (e) => navigate(e.detail, { replace: true })
    window.addEventListener(AUTH_NAV_EVENT, go)
    return () => window.removeEventListener(AUTH_NAV_EVENT, go)
  }, [navigate])
  return null
}

function Shell() {
  return (
    <>
      <a href="#main" className="skip-link">{t('app.skipToContent')}</a>
      <nav className="kc-nav" aria-label={t('nav.label')}>
        <NavLink to="/" end className="kc-nav__link">{t('nav.home')}</NavLink>
        <NavLink to="/worlds" className="kc-nav__link">{t('nav.worlds')}</NavLink>
        <NavLink to="/settings" className="kc-nav__link">{t('nav.settings')}</NavLink>
      </nav>
      <UpdatePrompt />
      <main id="main" tabIndex={-1}>
        <FocusOnNavigate />
        <AuthDeepLinkNavigator />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/worlds" element={<WorldMapPage />} />
          <Route path="/level/:levelId" element={<LevelPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/settings/privacy" element={<PrivacySettingsPage />} />
          <Route path="/delete-account" element={<DeleteAccountPage />} />
          <Route path="/accessibility" element={<AccessibilityPage />} />
          <Route path="/legal" element={<LegalPage />} />
          <Route path="/auth/success" element={<AuthSuccessPage />} />
          <Route path="/auth/error" element={<AuthErrorPage />} />
          <Route path="/auth/deleted" element={<AuthDeletedPage />} />
          <Route path="/auth/delete-error" element={<AuthDeleteErrorPage />} />
          {UiKitDemo && (
            <Route path="/dev/ui" element={<Suspense fallback={null}><UiKitDemo /></Suspense>} />
          )}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}

export default function App() {
  return (
    <SettingsProvider>
      <ConsentProvider>
      <AudioProvider>
        <ProgressProvider>
          <AuthProvider>
            <SyncProvider>
              <BrowserRouter>
                <Shell />
              </BrowserRouter>
            </SyncProvider>
          </AuthProvider>
        </ProgressProvider>
      </AudioProvider>
      </ConsentProvider>
    </SettingsProvider>
  )
}
