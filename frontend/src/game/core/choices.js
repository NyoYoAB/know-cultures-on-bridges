// Option order for a blank (FR-02): shuffled per play, stable for one seed.
import { createRandom, hashString } from './random.js'

/**
 * Fisher-Yates shuffle of a copy, with a random source.
 * @template T
 * @param {readonly T[]} items
 * @param {() => number} random
 * @returns {T[]}
 */
export function shuffle(items, random) {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * Options of a blank in the order for this play. The same seed and blank give the same order,
 * so a resumed level looks the same. Different blanks get different orders.
 * @param {{ id: string, options: string[] }} blank
 * @param {number} seed
 * @param {readonly string[]} [removed]  Options removed by hints.
 * @returns {string[]}
 */
export function choicesFor(blank, seed, removed = []) {
  const random = createRandom((seed ^ hashString(blank.id)) >>> 0)
  return shuffle(blank.options, random).filter((o) => !removed.includes(o))
}
