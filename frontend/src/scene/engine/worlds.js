// World descriptors and procedural silhouettes. World art (S-19, S-20) replaces
// the procedural layers with textures that use the same layer names.

/** Deterministic ridgeline: returns y values (0..1, from the top) for `points` samples. Pure. */
export function ridgeline(seed, points, base, amp) {
  const rnd = mulberry32(seed)
  const waves = [0, 1, 2].map((i) => ({ f: 1.3 + i * 1.7 + rnd(), p: rnd() * Math.PI * 2, a: 1 / (i + 1) }))
  const norm = waves.reduce((s, w) => s + w.a, 0)
  const ys = []
  for (let i = 0; i < points; i++) {
    const u = i / (points - 1)
    let v = 0
    for (const w of waves) v += Math.sin(u * Math.PI * 2 * w.f + w.p) * w.a
    ys.push(base - (v / norm) * amp)
  }
  return ys
}

function mulberry32(seed) {
  let a = seed | 0
  return function () {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const ridge = (color, speed, base, amp, seed, extra = {}) => ({ kind: 'ridge', color, speed, base, amp, seed, ...extra })

function world(id, name, palette, timeOfDay, weather) {
  return {
    id,
    name,
    timeOfDay,
    weather,
    palette,
    // Order is back to front. 'bridge' is the slot the bridge and the character render into.
    layers: [
      { kind: 'sky', speed: 0 },
      ridge('far', 0.12, 0.5, 0.1, 11, { haze: 0.35 }),
      ridge('mid', 0.3, 0.6, 0.07, 23, { haze: 0.15 }),
      { kind: 'water', speed: 0.55, top: 0.66 },
      { kind: 'bridge', speed: 1 },
      ridge('shade', 1.35, 0.97, 0.05, 37, { foreground: true }),
    ],
  }
}

// Palettes and time of day from the world bible (content/bible/worlds.md, art specification).
// Colour roles: skyTop and skyBottom (sky gradient), far and mid (ridges), water, accent (scarf), plank, shade (foreground).
export const PLACEHOLDER_WORLDS = {
  w1: world('w1', 'World 1', { skyTop: '#f4c6d0', skyBottom: '#f7f1e3', far: '#dde7e3', mid: '#6fa58c', water: '#2e4a62', accent: '#d94f30', plank: '#f7f1e3', shade: '#2e4a62' }, 'dawn', 'petals-mist'),
  w2: world('w2', 'World 2', { skyTop: '#f3e7cf', skyBottom: '#d8c3a0', far: '#6b737a', mid: '#5e7f3e', water: '#3d8c8a', accent: '#c0643e', plank: '#d8c3a0', shade: '#2a2118' }, 'afternoon', 'drizzle-sun'),
  w3: world('w3', 'World 3', { skyTop: '#1f3b73', skyBottom: '#f08a3c', far: '#7b5ea7', mid: '#7a4e2d', water: '#4e8c6a', accent: '#7b5ea7', plank: '#d9a441', shade: '#2b1608' }, 'sunset', 'dust-haze'),
  w4: world('w4', 'World 4', { skyTop: '#1e4e5c', skyBottom: '#a9b8c6', far: '#a9b8c6', mid: '#2f5d50', water: '#1e4e5c', accent: '#b8693a', plank: '#f4f7fa', shade: '#14262e' }, 'blue-hour', 'fog-snow'),
  w5: world('w5', 'World 5', { skyTop: '#23264f', skyBottom: '#2aa3a3', far: '#2f6b3f', mid: '#1d3a3a', water: '#2aa3a3', accent: '#f2a33a', plank: '#23264f', shade: '#0e1030' }, 'night', 'monsoon-fireflies'),
}
