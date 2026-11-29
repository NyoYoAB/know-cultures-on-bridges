// Render loop that sleeps when nothing moves and when the tab is hidden.
// Each frame: run the animators; render only while at least one is active or a frame was requested.

/**
 * @param {object} deps
 * @param {(cb: FrameRequestCallback) => number} deps.raf
 * @param {(id: number) => void} deps.caf
 * @param {(dtMs: number, nowMs: number) => {draw: boolean, again: boolean}} deps.step  advance state; draw = something changed this frame, again = something still moves
 * @param {() => void} deps.render
 * @param {() => boolean} [deps.isHidden]
 */
/** Longest step in ms. Above 4 fps a tween still follows wall time; a longer gap (tab resume) must not make the scene jump. */
export const MAX_STEP_MS = 250

export function createLoop({ raf, caf, step, render, isHidden = () => false }) {
  let id = 0
  let last = 0
  let running = false
  let dirty = false

  function frame(now) {
    id = 0
    if (!running) return
    if (isHidden()) {
      // Stop completely. wake() restarts it when the tab is visible again.
      running = false
      last = 0
      return
    }
    // Clamp dt: after a long pause the scene must not jump. A slow frame (20 fps and below) keeps its real time.
    const dt = last ? Math.min(now - last, MAX_STEP_MS) : 16.7
    last = now
    const { draw, again } = step(dt, now)
    if (draw || dirty) {
      dirty = false
      render()
    }
    if (again) {
      id = raf(frame)
    } else {
      running = false
      last = 0
    }
  }

  return {
    /** Ask for at least one frame (state changed). */
    wake() {
      dirty = true
      if (running || isHidden()) return
      running = true
      id = raf(frame)
    },
    stop() {
      running = false
      if (id) caf(id)
      id = 0
      last = 0
    },
    get running() {
      return running
    },
  }
}
