// Weather presets and the particle maths. No Pixi in this file, so it runs and is tested in Node.
// Preset IDs come from the world bible (content/bible/worlds.md, art specification).
//
// An emitter makes one kind of particle. Speeds are design px per second (design space 1600 x 900).
// `count` is the number at the high tier; the real number is count * tier.particleScale.

export const AREA = { x0: -400, x1: 2000, y0: -60, y1: 960 }

/** @typedef {{ kind: string, count: number, vx: [number, number], vy: [number, number], sway: number, swayHz: number,
 *   size: [number, number], alpha: [number, number], tints: string[], spin?: number, blinkHz?: number, stretch?: number }} Emitter */

/** @type {Record<string, { id: string, emitters: Emitter[], overlays: object[] }>} */
export const WEATHER_PRESETS = {
  'petals-mist': {
    id: 'petals-mist',
    emitters: [
      { kind: 'petal', count: 70, vx: [25, 60], vy: [35, 70], sway: 34, swayHz: 0.7, size: [0.5, 1.1], alpha: [0.75, 0.95], tints: ['#f4c6d0', '#ffe3e8', '#e99aa8'], spin: 1.6 },
    ],
    overlays: [{ kind: 'mist', bands: 3, color: '#f7f1e3', alpha: 0.28 }],
  },
  'drizzle-sun': {
    id: 'drizzle-sun',
    emitters: [
      { kind: 'drop', count: 160, vx: [-90, -60], vy: [620, 820], sway: 0, swayHz: 0, size: [0.6, 1], alpha: [0.25, 0.5], tints: ['#ffffff', '#dfe9ee'], stretch: 1 },
    ],
    overlays: [{ kind: 'shafts', count: 4, color: '#fff3c9', alpha: 0.16 }],
  },
  'dust-haze': {
    id: 'dust-haze',
    emitters: [
      { kind: 'mote', count: 90, vx: [35, 95], vy: [-14, 10], sway: 16, swayHz: 0.4, size: [0.4, 1.2], alpha: [0.25, 0.6], tints: ['#ffd9a0', '#f5b66a', '#fff0d2'] },
    ],
    overlays: [{ kind: 'haze', color: '#f08a3c', alpha: 0.16 }],
  },
  'fog-snow': {
    id: 'fog-snow',
    emitters: [
      { kind: 'flake', count: 150, vx: [-12, 18], vy: [38, 90], sway: 26, swayHz: 0.5, size: [0.4, 1], alpha: [0.6, 0.95], tints: ['#ffffff', '#eef4fa'] },
    ],
    overlays: [{ kind: 'mist', bands: 4, color: '#dfe7ee', alpha: 0.32 }],
  },
  'monsoon-fireflies': {
    id: 'monsoon-fireflies',
    emitters: [
      { kind: 'drop', count: 70, vx: [-60, -40], vy: [560, 720], sway: 0, swayHz: 0, size: [0.5, 0.9], alpha: [0.18, 0.34], tints: ['#cfe6ee'], stretch: 1 },
      { kind: 'glow', count: 36, vx: [-10, 14], vy: [-12, 8], sway: 30, swayHz: 0.35, size: [0.5, 1.1], alpha: [0.6, 1], tints: ['#f5d06f', '#fff0a6'], blinkHz: 0.45 },
    ],
    overlays: [{ kind: 'haze', color: '#2aa3a3', alpha: 0.1 }],
  },
}

/** Particle count for an emitter at a tier. Low tier gives 0 (no particles). */
export function particleCount(emitter, tier) {
  return Math.round(emitter.count * (tier?.particleScale ?? 0))
}

function mulberry(seed) {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const lerp = (a, b, t) => a + (b - a) * t

/** Make the particle state for one emitter. Typed arrays: no allocation per frame. */
export function createParticles(emitter, n, seed = 1, area = AREA) {
  const r = mulberry(seed)
  const s = {
    n,
    x: new Float32Array(n),
    y: new Float32Array(n),
    vx: new Float32Array(n),
    vy: new Float32Array(n),
    phase: new Float32Array(n),
    size: new Float32Array(n),
    alpha: new Float32Array(n),
    tint: new Uint8Array(n), // index into emitter.tints
    spin: new Float32Array(n),
    rot: new Float32Array(n),
    t: 0,
  }
  for (let i = 0; i < n; i++) {
    s.x[i] = lerp(area.x0, area.x1, r())
    s.y[i] = lerp(area.y0, area.y1, r())
    s.vx[i] = lerp(emitter.vx[0], emitter.vx[1], r())
    s.vy[i] = lerp(emitter.vy[0], emitter.vy[1], r())
    s.phase[i] = r() * Math.PI * 2
    s.size[i] = lerp(emitter.size[0], emitter.size[1], r())
    s.alpha[i] = lerp(emitter.alpha[0], emitter.alpha[1], r())
    s.tint[i] = Math.floor(r() * emitter.tints.length)
    s.spin[i] = (r() - 0.5) * 2 * (emitter.spin ?? 0)
  }
  return s
}

/** Advance particles by dtMs. Particles that leave the area wrap round to the other side. */
export function stepParticles(s, emitter, dtMs, area = AREA) {
  const dt = Math.min(dtMs, 50) / 1000
  s.t += dt
  const w = area.x1 - area.x0
  const h = area.y1 - area.y0
  const swayW = Math.PI * 2 * emitter.swayHz
  for (let i = 0; i < s.n; i++) {
    s.x[i] += (s.vx[i] + (emitter.sway ? Math.cos(s.t * swayW + s.phase[i]) * emitter.sway : 0)) * dt
    s.y[i] += s.vy[i] * dt
    s.rot[i] += s.spin[i] * dt
    if (s.x[i] > area.x1) s.x[i] -= w
    else if (s.x[i] < area.x0) s.x[i] += w
    if (s.y[i] > area.y1) s.y[i] -= h
    else if (s.y[i] < area.y0) s.y[i] += h
  }
}

/** Alpha of particle i now (fireflies blink). */
export function particleAlpha(s, emitter, i) {
  if (!emitter.blinkHz) return s.alpha[i]
  const b = 0.5 + 0.5 * Math.sin(s.t * Math.PI * 2 * emitter.blinkHz + s.phase[i] * 3)
  return s.alpha[i] * (0.15 + 0.85 * b * b)
}
