import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ProgressContext } from './progressContext.js'
import { EMPTY_PROGRESS, recordCompletion } from '../storage/progress.js'
import { loadProgress, saveProgress } from '../storage/index.js'

/** Progress on this device (ADR-0004). The sync client (S-36) merges it with the server. */
export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(EMPTY_PROGRESS)
  const [ready, setReady] = useState(false)
  const latest = useRef(progress)

  useEffect(() => {
    let cancelled = false
    loadProgress().then((p) => {
      if (cancelled) return
      latest.current = p
      setProgress(p)
      setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const complete = useCallback((levelId, stars) => {
    const next = recordCompletion(latest.current, levelId, stars)
    latest.current = next
    setProgress(next)
    return saveProgress(next)
  }, [])

  const markTutorialDone = useCallback(() => {
    if (latest.current.tutorialDone) return
    const next = { ...latest.current, tutorialDone: true }
    latest.current = next
    setProgress(next)
    return saveProgress(next)
  }, [])

  const value = useMemo(() => {
    const completed = new Set(Object.keys(progress.levels))
    const bestStars = (id) => progress.levels[id]?.bestStars ?? 0
    return { progress, completed, bestStars, complete, markTutorialDone, ready }
  }, [progress, complete, markTutorialDone, ready])

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
