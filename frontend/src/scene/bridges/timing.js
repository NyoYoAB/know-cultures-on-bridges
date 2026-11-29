// Animation times of the bridge, in ms. Kept apart from bridge.js so the UI can read them without the drawing code.
export const PLANK_LIGHT_MS = 650
export const DRAWBRIDGE_LEG_MS = 1800 // one way: up or down

/** Time that a drawbridge needs to light the plank, rise, and come down again, at full frame rate. */
export const DRAWBRIDGE_LIFT_MS = PLANK_LIGHT_MS + 2 * DRAWBRIDGE_LEG_MS
/**
 * The most that the next sentence waits for a lift. The tween is driven by frames, so on a slow device the lift takes
 * longer than DRAWBRIDGE_LIFT_MS. The screen waits for the lift itself, and this cap only stops a stuck animation.
 */
export const DRAWBRIDGE_CAP_MS = 20000

/** Beat in ms before the bridge changes after a correct answer. With a lift it is the cap: the lift ends it earlier. */
export function sentenceBeatMs({ reducedMotion, lift }) {
  if (reducedMotion) return 300
  return lift ? DRAWBRIDGE_CAP_MS : 900
}
