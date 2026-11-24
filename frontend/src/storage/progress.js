// Progress: { levels: { [levelId]: { bestStars, firstCompletedAt } }, tutorialDone }
// The merge is max / min / OR, so it is commutative, associative and idempotent (ADR-0004).
export const EMPTY_PROGRESS = { levels: {}, tutorialDone: false }

// Compare as instants: the server writes "+00:00", the client writes "Z".
function earliest(a, b) {
  if (!a) return b ?? null
  if (!b) return a
  return Date.parse(b) < Date.parse(a) ? b : a
}

export function mergeProgress(a, b) {
  const levels = { ...a.levels }
  for (const [id, r] of Object.entries(b.levels)) {
    const mine = levels[id]
    levels[id] = mine
      ? {
          bestStars: Math.max(mine.bestStars, r.bestStars),
          firstCompletedAt: earliest(mine.firstCompletedAt, r.firstCompletedAt),
        }
      : { ...r }
  }
  return { levels, tutorialDone: a.tutorialDone || b.tutorialDone }
}

/** Record a finished level; the best star count is kept. */
export function recordCompletion(progress, levelId, stars, now = new Date().toISOString()) {
  return mergeProgress(progress, {
    levels: { [levelId]: { bestStars: stars, firstCompletedAt: now } },
    tutorialDone: false,
  })
}

/** Local shape to the body of PUT /api/progress. */
export function toServer(progress) {
  return {
    levels: Object.entries(progress.levels).map(([levelId, r]) => ({ levelId, bestStars: r.bestStars, firstCompletedAt: r.firstCompletedAt })),
    tutorialDone: progress.tutorialDone,
  }
}

/** Response of GET or PUT /api/progress to the local shape. */
export function fromServer(data) {
  const levels = {}
  for (const l of data?.levels ?? []) levels[l.levelId] = { bestStars: l.bestStars, firstCompletedAt: l.firstCompletedAt ?? null }
  return { levels, tutorialDone: Boolean(data?.tutorialDone) }
}
