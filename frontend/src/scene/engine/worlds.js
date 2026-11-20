// Placeholder world descriptors and procedural silhouettes.
// Palettes are placeholders until the world bible (S-08) is merged. World art (S-19, S-20) replaces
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

function world(id, name, palette, timeOfDay) {
  return {
    id,
    name,
    timeOfDay,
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

export const PLACEHOLDER_WORLDS = {
  w1: world('w1', 'World 1', { skyTop: '#f6c9c3', skyBottom: '#fbe9d9', far: '#b9c7b4', mid: '#7f9c86', water: '#5fa3a8', accent: '#c8321e', plank: '#e9c99a', shade: '#2f4a3c' }, 'dawn'),
  w2: world('w2', 'World 2', { skyTop: '#f2c879', skyBottom: '#fbe6bd', far: '#c4b7a2', mid: '#a58e72', water: '#2f8c92', accent: '#a3361c', plank: '#e6d2ae', shade: '#4a3a2a' }, 'afternoon'),
  w3: world('w3', 'World 3', { skyTop: '#c0552a', skyBottom: '#f1a45a', far: '#9c5a47', mid: '#6e3f3a', water: '#b86a4a', accent: '#6a2c91', plank: '#efc48d', shade: '#2e1a1a' }, 'sunset'),
  w4: world('w4', 'World 4', { skyTop: '#123c52', skyBottom: '#8fc2cf', far: '#5f8999', mid: '#2d5668', water: '#1d5d74', accent: '#a8541f', plank: '#e3ecef', shade: '#0e2530' }, 'blue hour'),
  w5: world('w5', 'World 5', { skyTop: '#121a4a', skyBottom: '#3b3f8c', far: '#2c2f6b', mid: '#1a1c47', water: '#23306e', accent: '#f2b63d', plank: '#2a2a60', shade: '#0b0d28' }, 'night'),
}
