import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { createSession, newSeed } from '../game/core/index.js'
import { initLevelState, levelReducer } from '../features/level/levelReducer.js'
import { clearSession, loadSession, saveSession } from '../storage/index.js'
import { useProgress } from './useProgress.js'

const hasProgress = (s) => Object.keys(s.filled).length > 0 || s.mistakes > 0 || s.hintsUsed > 0

/**
 * Play state of one level. Status:
 *  - "loading": reading the saved session
 *  - "choose":  a saved session exists; the player picks resume or restart (FR-16)
 *  - "playing" / "complete"
 * The first session starts with a fresh seed. Each answer saves the session; completion saves progress.
 */
export function useLevel(level) {
  const { complete: recordComplete } = useProgress()
  const [status, setStatus] = useState('loading')
  const [saved, setSaved] = useState(null)
  const [state, dispatch] = useReducer(
    (s, a) => levelReducer(s, { ...a, level }),
    null,
    () => initLevelState(level, createSession(level, newSeed())),
  )
  const lastSaved = useRef(null)

  // Look for a saved session once per level.
  useEffect(() => {
    let cancelled = false
    loadSession(level.id).then((s) => {
      if (cancelled) return
      if (s && s.levelId === level.id && !s.complete && hasProgress(s)) {
        setSaved(s)
        setStatus('choose')
      } else {
        setStatus('playing')
      }
    })
    return () => {
      cancelled = true
    }
  }, [level.id])

  // Save after each change; on completion save progress and drop the resume state.
  useEffect(() => {
    if (status !== 'playing') return
    if (lastSaved.current === state.session) return
    lastSaved.current = state.session
    if (state.session.complete) {
      recordComplete(level.id, state.stars)
      clearSession(level.id)
    } else if (hasProgress(state.session)) {
      saveSession(state.session)
    }
  }, [state.session, state.stars, status, level.id, recordComplete])

  const resume = useCallback(() => {
    dispatch({ type: 'load', session: saved })
    setStatus('playing')
  }, [saved])
  const restart = useCallback(() => {
    clearSession(level.id)
    dispatch({ type: 'restart', seed: newSeed() })
    setStatus('playing')
  }, [level.id])

  return {
    status: status === 'playing' && state.session.complete ? 'complete' : status,
    state,
    select: (blankId) => dispatch({ type: 'select', blankId }),
    choose: (word) => dispatch({ type: 'choose', word }),
    hint: () => dispatch({ type: 'hint' }),
    resume,
    restart,
  }
}
