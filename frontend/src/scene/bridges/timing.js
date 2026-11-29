// Animation times of the bridge, in ms. Kept apart from bridge.js so the UI can read them without the drawing code.
export const PLANK_LIGHT_MS = 650
export const DRAWBRIDGE_LEG_MS = 1800 // one way: up or down

/** Time that a drawbridge needs to light the plank, rise, and come down again. */
export const DRAWBRIDGE_LIFT_MS = PLANK_LIGHT_MS + 2 * DRAWBRIDGE_LEG_MS
/** The beat before the next sentence replaces a lifted drawbridge: the lift plus a short margin. */
export const DRAWBRIDGE_BEAT_MS = DRAWBRIDGE_LIFT_MS + 250

/** Beat in ms before the bridge changes after a correct answer. */
export function sentenceBeatMs({ reducedMotion, lift }) {
  if (reducedMotion) return 300
  return lift ? DRAWBRIDGE_BEAT_MS : 900
}
