// Signature moments: one short scene at the end of each world (level 10), from the world bible:
// w1 lanterns rise, w2 a rainbow, w3 the falls catch the sunset, w4 the fog clears, w5 a festival of lights.
// Pure data and maths here (no Pixi), so every variant is tested in Node.
//
// Variants:
//   full  - high and medium tier: motion and particles (medium uses half the particles)
//   light - low tier: no particles, no sway; a simple still picture that fades in and out
//   calm  - reduced motion (wins over the tier): a slow fade of a still picture, no movement and no flashing

export const SIGNATURE = {
  w1: { id: 'lanterns-rise', title: 'Lanterns rise', seconds: { full: 9, light: 5, calm: 5 } },
  w2: { id: 'rainbow', title: 'A rainbow', seconds: { full: 8, light: 5, calm: 5 } },
  w3: { id: 'falls-sunset', title: 'The falls catch the sunset', seconds: { full: 9, light: 5, calm: 5 } },
  w4: { id: 'fog-clears', title: 'The fog clears', seconds: { full: 9, light: 5, calm: 6 } },
  w5: { id: 'festival-of-lights', title: 'A festival of lights', seconds: { full: 10, light: 5, calm: 5 } },
}

/** Which version to play. Reduced motion always gives the calm one. */
export function variantFor(tier, reducedMotion) {
  if (reducedMotion) return 'calm'
  return tier.particleScale > 0 ? 'full' : 'light'
}

export function signatureFor(worldId) {
  const s = SIGNATURE[worldId]
  if (!s) throw new Error(`No signature moment for world: ${worldId}`)
  return s
}

// ---------- Maths ----------

export const clamp01 = (v) => Math.min(1, Math.max(0, v))
/** 0 before a, 1 after b, smooth in between. */
export const phase = (t, a, b) => {
  const x = clamp01((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
/** Rises from a to b, stays, falls from c to d. */
export const pulse = (t, a, b, c, d) => phase(t, a, b) * (1 - phase(t, c, d))

function rng(seed) {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Number of items for a variant: full = base * particleScale, light and calm = a small fixed number of still items. */
export function countFor(base, variant, tier, still = 8) {
  if (variant === 'full') return Math.max(1, Math.round(base * tier.particleScale))
  return still
}

// ---------- w1: lanterns ----------

/** Lantern plan. x0 in design px, delay in seconds, riseSpeed in px/s, sway in px. */
export function lanternPlan(n, seed = 11) {
  const r = rng(seed)
  return Array.from({ length: n }, (_, i) => ({
    x0: 120 + r() * 1360,
    delay: (i / n) * 3.6 + r() * 0.6,
    riseSpeed: 46 + r() * 38,
    sway: 10 + r() * 26,
    swayHz: 0.25 + r() * 0.25,
    phase: r() * Math.PI * 2,
    size: 0.7 + r() * 0.7,
    warm: r() > 0.35, // vermilion or paper gold
  }))
}

/** Position of a lantern at time t (seconds). It starts near the water and rises out of the top. */
export function lanternAt(l, t, startY = 640) {
  const age = t - l.delay
  if (age < 0) return null
  return { x: l.x0 + Math.sin(age * Math.PI * 2 * l.swayHz + l.phase) * l.sway, y: startY - age * l.riseSpeed, alpha: pulse(age, 0, 0.9, 5.5, 8) }
}

// ---------- w2: rainbow ----------

export const RAINBOW = {
  cx: 800,
  cy: 700,
  outer: 560,
  band: 15,
  // Soft colours that also keep their order (red outside, violet inside), so the order helps people who do not see colour well.
  colours: ['#E5574F', '#F29A4B', '#F6D45E', '#7FBF6B', '#4FA6C9', '#5B6FC2', '#8A62B3'],
}

/** End angle of the arc as it draws from left (pi) to right (2 pi). */
export const rainbowSweep = (t01) => Math.PI + Math.PI * phase(t01, 0.08, 0.55)

// ---------- w5: bursts of light ----------

export function burstPlan(n, seed = 5) {
  const r = rng(seed)
  const colours = ['#F5D06F', '#F2A33A', '#2AA3A3', '#FFFFFF']
  return Array.from({ length: n }, (_, i) => ({
    x: 180 + r() * 1240,
    y: 130 + r() * 230,
    delay: 1.5 + (i / n) * 6 + r() * 0.5,
    colour: colours[Math.floor(r() * colours.length)],
    sparks: 14 + Math.floor(r() * 8),
    radius: 70 + r() * 60,
  }))
}

/** Spark position for burst b at age (seconds since it went off). Sparks fly out and fall a little. */
export function sparkAt(b, k, age) {
  if (age < 0 || age > 2.2) return null
  const a = (k / b.sparks) * Math.PI * 2
  const p = 1 - (1 - Math.min(1, age / 1.1)) ** 3
  return { x: b.x + Math.cos(a) * b.radius * p, y: b.y + Math.sin(a) * b.radius * p + age * age * 22, alpha: 1 - phase(age, 0.8, 2.2) }
}

/** Light string: n bulbs along a sagging line, switched on from left to right. */
export function lightString(x0, x1, y, sag, n) {
  return Array.from({ length: n }, (_, i) => {
    const u = n === 1 ? 0.5 : i / (n - 1)
    return { x: x0 + (x1 - x0) * u, y: y + sag * 4 * u * (1 - u), onAt: u }
  })
}
