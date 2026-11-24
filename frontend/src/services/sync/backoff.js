const BASE_MS = 2000
const MAX_MS = 5 * 60 * 1000

/**
 * Wait before retry number `attempt` (0 for the first retry): 2 s, 4 s, 8 s ... at most 5 minutes,
 * with up to 25 % random spread so many devices do not return at once.
 * @param {number} attempt
 * @param {() => number} [random]
 */
export function backoffDelay(attempt, random = Math.random) {
  const base = Math.min(MAX_MS, BASE_MS * 2 ** attempt)
  return Math.round(base * (1 + 0.25 * random()))
}
