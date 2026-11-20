// Star rule (FR-06), documented in architecture.md, section "Game rules".

/**
 * Stars for a completed level.
 * 3 stars: no mistakes and no hints. 2 stars: mistakes + hints is 1 or 2. 1 star: more.
 * @param {number} mistakes
 * @param {number} hintsUsed
 * @returns {1 | 2 | 3}
 */
export function starsFor(mistakes, hintsUsed) {
  if (!Number.isInteger(mistakes) || !Number.isInteger(hintsUsed) || mistakes < 0 || hintsUsed < 0) {
    throw new RangeError('mistakes and hintsUsed must be non-negative integers')
  }
  const cost = mistakes + hintsUsed
  if (cost === 0) return 3
  if (cost <= 2) return 2
  return 1
}

/**
 * The best of an earlier result and a new one. A replay never lowers the stars.
 * @param {number | null | undefined} previous
 * @param {1 | 2 | 3} next
 * @returns {1 | 2 | 3}
 */
export function bestStars(previous, next) {
  return /** @type {1 | 2 | 3} */ (Math.max(previous ?? 0, next))
}
