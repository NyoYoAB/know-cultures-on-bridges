// Pure model of the world map (FR-05, FR-06, FR-16). Unlock rules come from the game core.
import { blockingLevel, contentOrder, isUnlocked, nextPlayable } from '../../game/core/index.js'

export const WORLD_IDS = ['w1', 'w2', 'w3', 'w4', 'w5']

/**
 * @param {{ id: string, world: string, order: number, title: string }[]} levels  All levels.
 * @param {ReadonlySet<string>} completed
 * @param {(id: string) => number} bestStars
 */
export function buildMap(levels, completed, bestStars) {
  const ordered = contentOrder(levels)
  const worlds = WORLD_IDS.map((id, i) => {
    const own = ordered.filter((l) => l.world === id)
    const cards = own.map((l) => {
      const done = completed.has(l.id)
      const open = isUnlocked(l.id, ordered, completed)
      return {
        id: l.id,
        order: l.order,
        title: l.title,
        state: done ? 'done' : open ? 'open' : 'locked',
        stars: bestStars(l.id),
        blockedBy: open ? null : (blockingLevel(l.id, ordered, completed)?.title ?? null),
      }
    })
    return {
      id,
      number: i + 1,
      levels: cards,
      // A world is open when its first level is open. A world with no levels yet is shown as coming soon.
      unlocked: cards.length > 0 && cards[0].state !== 'locked',
      comingSoon: cards.length === 0,
      doneCount: cards.filter((c) => c.state === 'done').length,
    }
  })
  return { worlds, next: nextPlayable(ordered, completed)?.id ?? null }
}
