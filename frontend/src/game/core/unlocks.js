// Linear unlock rule (FR-05). Unlocks are derived from progress, never stored (ADR-0004).

/**
 * Sort level references in content order: world number, then order inside the world.
 * @param {{ id: string, world: string, order: number }[]} levels
 */
export function contentOrder(levels) {
  const worldNo = (/** @type {string} */ w) => Number(w.replace(/^w/, ''))
  return levels.slice().sort((a, b) => worldNo(a.world) - worldNo(b.world) || a.order - b.order)
}

/**
 * True when the level can be played: it is the first level, or the level before it in content
 * order is complete. Level 1 of world N+1 opens when the last level of world N is complete.
 * @param {string} levelId
 * @param {{ id: string, world: string, order: number }[]} levels  All levels (any order).
 * @param {ReadonlySet<string> | readonly string[]} completed  IDs of completed levels.
 */
export function isUnlocked(levelId, levels, completed) {
  const done = completed instanceof Set ? completed : new Set(completed)
  const ordered = contentOrder(levels)
  const i = ordered.findIndex((l) => l.id === levelId)
  if (i < 0) return false
  return i === 0 || done.has(ordered[i - 1].id)
}

/**
 * The first level that is unlocked but not complete, or null when all are complete.
 * @param {{ id: string, world: string, order: number }[]} levels
 * @param {ReadonlySet<string> | readonly string[]} completed
 */
export function nextPlayable(levels, completed) {
  const done = completed instanceof Set ? completed : new Set(completed)
  return contentOrder(levels).find((l) => !done.has(l.id)) ?? null
}

/**
 * The level that must be finished before a locked level opens, or null when it is open.
 * The UI uses it for the "finish X first" message.
 * @param {string} levelId
 * @param {{ id: string, world: string, order: number }[]} levels
 * @param {ReadonlySet<string> | readonly string[]} completed
 */
export function blockingLevel(levelId, levels, completed) {
  if (isUnlocked(levelId, levels, completed)) return null
  const ordered = contentOrder(levels)
  const i = ordered.findIndex((l) => l.id === levelId)
  return i > 0 ? ordered[i - 1] : null
}
