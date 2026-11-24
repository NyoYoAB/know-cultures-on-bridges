// Camera and parallax maths. Pure functions plus a small stateful camera, so they run without WebGL.

/** Design space of the scene. The artist and the engine both use these units. */
export const DESIGN = { width: 1600, height: 900 }

/** How far the camera can move, in design px. A layer with speed s moves s * SPAN across the full pan. */
export const SPAN = 600

/** Camera limits. 0 shows the left end of the bridge at the design position. Below 0 the world moves right, so on a narrow screen the left end (the sentence) can be brought into view. */
export const CAMERA_MIN = -1
export const CAMERA_MAX = 1

/** Fit the design height to the container, centre horizontally. Works for phones in portrait and wide screens. */
export function fitScene(viewW, viewH, design = DESIGN) {
  const scale = Math.max(viewH / design.height, 1e-6)
  return { scale, x: (viewW - design.width * scale) / 2, y: 0 }
}

/** X offset (design px) of a layer for a camera position 0..1. Speed 0 = sky (fixed), 1 = moves with the world. */
export function parallaxOffset(cam01, speed, span = SPAN) {
  return -cam01 * speed * span
}

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

export function createCamera({ reducedMotion = false } = {}) {
  let x = 0
  let from = 0
  let to = 0
  let t = 1
  let duration = 0
  let reduced = reducedMotion
  return {
    get x() {
      return x
    },
    get moving() {
      return t < 1
    },
    setReducedMotion(v) {
      reduced = !!v
      if (reduced && t < 1) {
        x = to
        t = 1
      }
    },
    /** Move to a position 0..1. Reduced motion snaps. Returns true when the position changed at once. */
    panTo(target, ms = 900) {
      const next = Math.min(CAMERA_MAX, Math.max(CAMERA_MIN, target))
      if (reduced || ms <= 0) {
        const changed = next !== x
        x = to = from = next
        t = 1
        return changed
      }
      from = x
      to = next
      duration = ms
      t = 0
      return false
    },
    /** Advance by dt ms. Returns true when x changed. */
    update(dtMs) {
      if (t >= 1) return false
      t = Math.min(1, t + dtMs / duration)
      x = from + (to - from) * easeInOutCubic(t)
      return true
    },
  }
}

/**
 * Camera position (0..1) that keeps the given anchors inside the view.
 * anchors: design-px rectangles { x, width } in world space. fit: result of fitScene. viewW: container width in CSS px.
 * margin: CSS px kept free at both edges. current01: where the camera is now, to move as little as possible.
 * If the anchors are wider than the view, the left edge wins: the first anchor (the sentence) stays in view.
 */
export function focusCamera({ anchors, fit, viewW, margin = 16, current01 = 0, span = SPAN }) {
  if (!anchors.length) return current01
  const minX = Math.min(...anchors.map((a) => a.x))
  const maxX = Math.max(...anchors.map((a) => a.x + a.width))
  // Screen x of a world x is fit.x + (x - camPx) * scale. Solve for the camera pixel position.
  const leftLimit = minX + (fit.x - margin) / fit.scale // camPx must not be larger (left edge stays in view)
  const rightLimit = maxX + (fit.x - viewW + margin) / fit.scale // camPx must not be smaller (right edge stays in view)
  const cur = current01 * span
  let px = cur
  if (rightLimit > leftLimit) px = leftLimit // does not fit: keep the left edge (the sentence)
  else px = Math.min(leftLimit, Math.max(rightLimit, cur))
  return Math.min(CAMERA_MAX, Math.max(CAMERA_MIN, px / span))
}
