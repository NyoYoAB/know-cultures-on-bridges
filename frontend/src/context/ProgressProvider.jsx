import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PROGRESS_CHANGED_EVENT } from './progressEvents.js'
import { ProgressContext } from './progressContext.js'
import { EMPTY_PROGRESS, mergeProgress, recordCompletion } from '../storage/progress.js'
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
    // The sync client listens for this (S-36). Merges from the server do not send it, so there is no loop.
    window.dispatchEvent(new Event(PROGRESS_CHANGED_EVENT))
    return saveProgress(next)
  }, [])

  /** The tutorial is done. tutorialDone syncs, so the sync client gets the change event too. */
  const markTutorialDone = useCallback(() => {
    if (latest.current.tutorialDone) return
    const next = { ...latest.current, tutorialDone: true }
    latest.current = next
    setProgress(next)
    window.dispatchEvent(new Event(PROGRESS_CHANGED_EVENT))
    return saveProgress(next)
  }, [])

  /** Merge progress that came from the server (max-merge, so nothing is lost). */
  const mergeIn = useCallback((remote) => {
    const next = mergeProgress(latest.current, remote)
    latest.current = next
    setProgress(next)
    return saveProgress(next)
  }, [])

  const getLatest = useCallback(() => latest.current, [])

  const value = useMemo(() => {
    const completed = new Set(Object.keys(progress.levels))
    const bestStars = (id) => progress.levels[id]?.bestStars ?? 0
    return { progress, completed, bestStars, complete, markTutorialDone, mergeIn, getLatest, ready }
  }, [progress, complete, markTutorialDone, mergeIn, getLatest, ready])

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
