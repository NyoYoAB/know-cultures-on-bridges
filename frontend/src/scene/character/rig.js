// Character rig maths. Pure functions, no Pixi: every animation is tested in Node.
//
// Local space: origin on the ground under the hips, x to the right (facing right), y down, so "up" is negative.
// Sizes are design px (the character is about 110 px tall).

export const BODY = {
  thigh: 24,
  shin: 24,
  hipHeight: 46, // hip above the ground at rest (leg nearly straight)
  torso: 34,
  neck: 4,
  head: 17, // radius
  upperArm: 17,
  foreArm: 15,
}

export const GAITS = {
  walk: { speed: 120, hip: 45, stride: 36, duty: 0.6, lift: 9, bob: 2.2, lean: 0.05, armSwing: 0.55 },
  run: { speed: 300, hip: 38, stride: 48, duty: 0.36, lift: 18, bob: 5, lean: 0.2, armSwing: 0.9 },
}

const TAU = Math.PI * 2
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const easeInOut = (t) => t * t * (3 - 2 * t)

/** Gait cycle time in seconds for one foot (stance plus swing). Stance covers `stride` px at `speed`. */
export function cycleTime(gait, speed = gait.speed) {
  return gait.stride / speed / gait.duty
}

/**
 * Foot position relative to the hip for a foot at gait phase p in 0..1.
 * During stance (p < duty) the foot moves back linearly at exactly the ground speed, so it does not slide.
 */
export function footPath(gait, p) {
  const { stride, duty, lift } = gait
  if (p < duty) {
    const u = p / duty
    return { x: stride / 2 - stride * u, y: 0, stance: true }
  }
  const u = (p - duty) / (1 - duty)
  return { x: -stride / 2 + stride * easeInOut(u), y: -lift * Math.sin(Math.PI * u), stance: false }
}

/**
 * Two-bone leg IK. hip and foot are in local space. The knee bends forward (+x).
 * Returns { knee, reach } where reach is false if the foot was too far and the leg is straight.
 */
export function solveLeg(hip, foot, l1 = BODY.thigh, l2 = BODY.shin) {
  const dx = foot.x - hip.x
  const dy = foot.y - hip.y
  let d = Math.hypot(dx, dy)
  const max = l1 + l2 - 1e-6
  let reach = true
  if (d > max) {
    d = max
    reach = false
  }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a))
  const ux = dx / Math.hypot(dx, dy)
  const uy = dy / Math.hypot(dx, dy)
  // Perpendicular, chosen so the knee is in front (larger x) of the hip-foot line.
  const px = -uy
  const py = ux
  const sign = px >= 0 ? 1 : -1
  return { knee: { x: hip.x + ux * a + sign * px * h, y: hip.y + uy * a + sign * py * h }, reach }
}

/** Two-bone arm from shoulder angle (0 = hanging down, positive = forward) and elbow bend. */
export function armPoints(shoulder, angle, bend) {
  const e = { x: shoulder.x + Math.sin(angle) * BODY.upperArm, y: shoulder.y + Math.cos(angle) * BODY.upperArm }
  const a2 = angle + bend
  return { elbow: e, hand: { x: e.x + Math.sin(a2) * BODY.foreArm, y: e.y + Math.cos(a2) * BODY.foreArm } }
}

/**
 * Pose of the whole body.
 * anim: 'idle' | 'walk' | 'run' | 'cheer' | 'stumble'. t = seconds since the animation started (for walk and run:
 * time on the gait clock). speed is the ground speed in px/s for walk and run.
 * Returns joint positions in local space, plus lean (radians, positive = forward) and blink (0..1).
 */
export function evalPose(anim, t, opts = {}) {
  const gait = anim === 'run' ? GAITS.run : GAITS.walk
  const speed = opts.speed ?? gait.speed
  let bobY = 0
  let lean = 0
  let hipX = 0
  let legs
  let armAngles = [0.08, -0.08]
  let armBends = [0.25, 0.25]
  let headTilt = 0

  const idleBreath = Math.sin(t * 1.9)

  if (anim === 'walk' || anim === 'run') {
    const T = cycleTime(gait, speed)
    const phase = (t / T) % 1
    const p = [phase, (phase + 0.5) % 1]
    const hipH = gait.hip - gait.bob * (0.5 + 0.5 * Math.cos(phase * TAU * 2))
    legs = p.map((pp) => {
      const f = footPath({ ...gait }, pp)
      const hip = { x: hipX, y: -hipH }
      const foot = { x: hipX + f.x, y: f.y }
      return { hip, foot, stance: f.stance, ...solveLeg(hip, foot) }
    })
    const swing = Math.sin(phase * TAU)
    armAngles = [-swing * gait.armSwing, swing * gait.armSwing]
    armBends = anim === 'run' ? [1.2, 1.2] : [0.3, 0.3]
    lean = gait.lean
    bobY = 0
    headTilt = Math.sin(phase * TAU * 2) * 0.02
  } else {
    let hipH = BODY.hipHeight - 1.5 + idleBreath * 0.8
    const hip = (dx) => ({ x: dx, y: -hipH })
    if (anim === 'cheer') {
      // Two hops with both arms up, then a settle.
      const hop = Math.abs(Math.sin(Math.min(t, 0.8) * Math.PI * 2.5))
      bobY = -hop * 34
      const tuck = hop * 10
      hipH = BODY.hipHeight - 2
      legs = [-5, 6].map((dx, i) => {
        const h = hip(dx)
        const foot = { x: dx + (i ? 4 : -4), y: -tuck * 0.6 }
        return { hip: h, foot, stance: tuck < 1, ...solveLeg(h, foot) }
      })
      armAngles = [Math.PI - 0.5 + Math.sin(t * 12) * 0.12, Math.PI - 0.9 - Math.sin(t * 12) * 0.12]
      armBends = [0.2, 0.2]
      headTilt = -0.12
      lean = -0.05
    } else if (anim === 'stumble') {
      // Trip: lean forward fast, one foot catches, arms flail, then recover.
      const u = clamp01(t / 0.9)
      const k = Math.sin(u * Math.PI)
      lean = 0.55 * k
      hipH = BODY.hipHeight - 7 * k
      hipX = 6 * k
      legs = [0, 1].map((i) => {
        const h = { x: hipX + (i ? 4 : -4), y: -hipH }
        const foot = { x: h.x + (i ? 16 * k : -10 * k), y: i ? -6 * k : 0 }
        return { hip: h, foot, stance: !i, ...solveLeg(h, foot) }
      })
      armAngles = [1.8 * k + Math.sin(t * 16) * 0.3 * k, -1.2 * k + Math.cos(t * 16) * 0.3 * k]
      armBends = [0.4, 0.4]
      headTilt = 0.15 * k
    } else {
      // idle
      legs = [-5, 6].map((dx) => {
        const h = hip(dx)
        const foot = { x: dx, y: 0 }
        return { hip: h, foot, stance: true, ...solveLeg(h, foot) }
      })
      armAngles = [0.1 + idleBreath * 0.03, -0.06 - idleBreath * 0.03]
      lean = 0.01 * idleBreath
      headTilt = Math.sin(t * 0.7) * 0.04
    }
  }

  const hipC = { x: legs.reduce((s, l) => s + l.hip.x, 0) / 2, y: legs[0].hip.y + bobY }
  const sp = Math.sin(lean)
  const cp = Math.cos(lean)
  // Torso leans around the hip.
  const shoulder = { x: hipC.x + sp * BODY.torso, y: hipC.y - cp * BODY.torso }
  const neck = { x: shoulder.x + sp * BODY.neck, y: shoulder.y - cp * BODY.neck }
  const head = { x: neck.x + Math.sin(lean + headTilt) * (BODY.head + 2), y: neck.y - Math.cos(lean + headTilt) * (BODY.head + 2) }
  const arms = armAngles.map((a, i) => armPoints({ x: shoulder.x - 1 + i * 2, y: shoulder.y + 3 }, a, armBends[i]))

  // Blink: a quick close every 3.4 s.
  const bt = (t % 3.4) / 3.4
  const blink = bt > 0.96 ? 1 : 0

  return {
    legs: legs.map((l) => ({ hip: { x: l.hip.x, y: l.hip.y + bobY }, knee: { x: l.knee.x, y: l.knee.y + bobY }, foot: { x: l.foot.x, y: l.foot.y + (anim === 'cheer' ? bobY : 0) }, stance: l.stance })),
    hip: hipC,
    shoulder,
    neck,
    head,
    arms,
    lean,
    headTilt,
    blink,
    bobY,
  }
}

/** Duration of one-shot animations in seconds. */
export const DURATION = { cheer: 1.1, stumble: 1.0 }

/** Walk time for a distance at a speed (seconds), at least a short step. */
export function walkDuration(distance, speed = GAITS.walk.speed) {
  return Math.max(0.3, Math.abs(distance) / speed)
}

// ---- Scarf: a verlet chain that trails behind the neck ----

export function createScarf(n = 8, segment = 9) {
  const pts = []
  for (let i = 0; i < n; i++) pts.push({ x: -i * segment, y: 0, px: -i * segment, py: 0 })
  return { pts, segment }
}

/**
 * Advance the scarf. anchor is the neck in the same space as the chain (world or local).
 * wind is a force in px/s^2 (negative x = trailing behind a character that walks right).
 */
export function stepScarf(scarf, anchor, dtSec, wind = { x: 0, y: 0 }) {
  const { pts, segment } = scarf
  const g = 260 // gravity, px/s^2
  const damping = 0.94
  pts[0].px = pts[0].x
  pts[0].py = pts[0].y
  pts[0].x = anchor.x
  pts[0].y = anchor.y
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i]
    const vx = (p.x - p.px) * damping
    const vy = (p.y - p.py) * damping
    p.px = p.x
    p.py = p.y
    p.x += vx + wind.x * dtSec * dtSec
    p.y += vy + (g + wind.y) * dtSec * dtSec
  }
  // Length constraints, a few passes.
  for (let iter = 0; iter < 4; iter++) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1]
      const b = pts[i]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const d = Math.hypot(dx, dy) || 1e-6
      const diff = (d - segment) / d
      if (i === 1) {
        b.x -= dx * diff
        b.y -= dy * diff
      } else {
        a.x += dx * diff * 0.5
        a.y += dy * diff * 0.5
        b.x -= dx * diff * 0.5
        b.y -= dy * diff * 0.5
      }
    }
  }
}
