// Small seeded random number generator, so a resumed level shows the same option order.

/**
 * Hash a string to a 32-bit integer (FNV-1a).
 * @param {string} text
 */
export function hashString(text) {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/**
 * Mulberry32: a fast, good-enough PRNG for game choices (not for security).
 * @param {number} seed
 * @returns {() => number} returns numbers in [0, 1)
 */
export function createRandom(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A new seed for a new play. */
export function newSeed() {
  return Math.floor(Math.random() * 2 ** 32) >>> 0
}
