// Progress: { levels: { [levelId]: { bestStars, firstCompletedAt } }, tutorialDone }
// The merge is max / min / OR, so it is commutative, associative and idempotent (ADR-0004).
export const EMPTY_PROGRESS = { levels: {}, tutorialDone: false }

export function mergeProgress(a, b) {
  const levels = { ...a.levels }
  for (const [id, r] of Object.entries(b.levels)) {
    const mine = levels[id]
    levels[id] = mine
      ? {
          bestStars: Math.max(mine.bestStars, r.bestStars),
          firstCompletedAt: [mine.firstCompletedAt, r.firstCompletedAt].filter(Boolean).sort()[0] ?? null,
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
