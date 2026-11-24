import { buildErrorReport, buildEvent } from './sanitize.js'

const MAX_BATCH = 50
const MAX_ERRORS_PER_SESSION = 5

/**
 * First-party diagnostics (ADR-0008). Nothing is queued or sent unless the player said "Allow".
 * No token, no user ID, no device ID goes with a request.
 * @param {{ send: (path: string, body: object) => Promise<unknown>, appVersion?: string, platform?: string }} deps
 */
export function createDiagnostics({ send, appVersion = 'dev', platform = 'web' }) {
  let enabled = false
  let queue = []
  let errorsSent = 0

  return {
    /** Turning diagnostics off also drops everything that waits to be sent. */
    setEnabled(value) {
      enabled = Boolean(value)
      if (!enabled) queue = []
    },
    isEnabled: () => enabled,
    track(name, levelId) {
      if (!enabled) return
      const event = buildEvent(name, levelId)
      if (event) queue.push(event)
      if (queue.length >= MAX_BATCH) this.flush()
    },
    reportError(err) {
      if (!enabled || errorsSent >= MAX_ERRORS_PER_SESSION) return Promise.resolve()
      errorsSent += 1
      return send('/api/diagnostics/errors', buildErrorReport(err, { appVersion, platform })).catch(() => {})
    },
    flush() {
      if (!enabled || queue.length === 0) return Promise.resolve()
      const events = queue.splice(0, MAX_BATCH)
      return send('/api/diagnostics/events', { events }).catch(() => {})
    },
  }
}
