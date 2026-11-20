import { useEffect } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { useProgress } from '../hooks/useProgress.js'
import { PROGRESS_CHANGED_EVENT } from './progressEvents.js'
import { apiFetch, apiUrl } from '../utils/api.js'
import { fromServer, toServer } from '../storage/progress.js'
import { StopSync, createSyncRunner } from '../services/sync/syncRunner.js'

/**
 * Keeps local progress and server progress in step for a signed-in player (ADR-0004).
 * It sends the whole local state (PUT /api/progress); the server merges and answers with the merged state.
 * Runs on sign-in, on level completion, on app resume and when the network returns. Play never waits for it.
 * Renders nothing.
 */
export function SyncProvider({ children }) {
  const { signedIn } = useAuth()
  const { getLatest, mergeIn, ready } = useProgress()

  useEffect(() => {
    if (!signedIn || !ready) return undefined
    const runner = createSyncRunner({
      async run() {
        const res = await apiFetch(apiUrl('/api/progress'), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(toServer(getLatest())),
        })
        // 401: the session ended. apiFetch has already told the app, so stop without a retry.
        if (res.status === 401) throw new StopSync()
        if (!res.ok) throw new Error(`sync failed: ${res.status}`)
        await mergeIn(fromServer(await res.json()))
      },
    })
    const trigger = () => runner.trigger()
    const onVisible = () => {
      if (!document.hidden) trigger()
    }
    window.addEventListener(PROGRESS_CHANGED_EVENT, trigger)
    window.addEventListener('online', trigger)
    document.addEventListener('visibilitychange', onVisible)
    trigger()
    return () => {
      window.removeEventListener(PROGRESS_CHANGED_EVENT, trigger)
      window.removeEventListener('online', trigger)
      document.removeEventListener('visibilitychange', onVisible)
      runner.stop()
    }
  }, [signedIn, ready, getLatest, mergeIn])

  return children
}
