import { useCallback, useEffect, useMemo, useState } from 'react'
import { SettingsContext } from './settingsContext.js'
import { DEFAULT_SETTINGS } from '../storage/settings.js'
import { loadSettings, saveSettings } from '../storage/index.js'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** Reflect settings on <html> so styles (owned by the UI developer) can react to them. */
function applyToDocument(s) {
  const root = document.documentElement
  root.dataset.textSize = s.textSize
  root.dataset.reducedMotion = String(s.reducedMotion)
  root.dataset.quality = s.quality
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [ready, setReady] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadSettings(prefersReducedMotion()).then((s) => {
      if (cancelled) return
      setSettings(s)
      setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    applyToDocument(settings)
  }, [settings])

  const update = useCallback((patch) => {
    // Apply at once; save in the background.
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      saveSettings(next).then((ok) => setSaveFailed(!ok))
      return next
    })
  }, [])

  const value = useMemo(() => ({ settings, update, ready, saveFailed }), [settings, update, ready, saveFailed])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
