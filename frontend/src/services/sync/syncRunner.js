import { backoffDelay } from './backoff.js'

/** Error that means "stop, do not retry" (for example 401: the session ended). */
export class StopSync extends Error {}

/**
 * Runs `run()` in the background (ADR-0004). Play never waits for it.
 *  - trigger() while idle starts a run; while running it asks for one more run afterwards.
 *  - A failed run retries with exponential backoff. trigger() while waiting retries at once
 *    (for example when the network comes back).
 *  - A StopSync error ends the run without a retry.
 * @param {{ run: () => Promise<void>, delay?: (attempt: number) => number, schedule?: typeof setTimeout, cancel?: typeof clearTimeout }} o
 */
export function createSyncRunner({ run, delay = backoffDelay, schedule = setTimeout, cancel = clearTimeout }) {
  let running = false
  let again = false
  let attempt = 0
  let timer = null
  let stopped = false

  async function start() {
    running = true
    try {
      do {
        again = false
        await run()
        attempt = 0
      } while (again && !stopped)
      running = false
    } catch (err) {
      if (err instanceof StopSync || stopped) {
        running = false
        return
      }
      timer = schedule(() => {
        timer = null
        start()
      }, delay(attempt++))
    }
  }

  return {
    trigger() {
      if (stopped) return
      if (timer) {
        cancel(timer)
        timer = null
        start()
      } else if (running) {
        again = true
      } else {
        start()
      }
    },
    stop() {
      stopped = true
      if (timer) cancel(timer)
      timer = null
    },
  }
}
