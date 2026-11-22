// Five original music loops, one per world, composed and played by code (no samples, no third-party music).
// Moods follow the world bible: w1 dawn, w2 golden afternoon, w3 sunset, w4 blue hour with snow, w5 monsoon dusk and night.
// The scales borrow from each region (pentatonic, major and mixolydian, minor pentatonic, Dorian, Hijaz) in an
// abstract and respectful way: no tune is copied from any piece of music.
// Each loop is seamless: notes and reverb wrap round the end, and the file is the steady-state pass.

import { SR, TAU, bell, buf, db, kalimba, mixInto, mtof, noiseBurst, pad, pluck, reverb, rng, thump } from './dsp.mjs'

/** Play a list of events [beat, midi, durBeats, gain] with an instrument, wrapping round the loop end. */
function play(out, bpm, events, make, gain = 1) {
  const spb = 60 / bpm
  events.forEach(([beat, midi, dur = 1, g = 1], i) => {
    mixInto(out, make(midi, dur * spb, i), beat * spb, gain * g, true)
  })
}

function snap(freq, seconds) {
  return Math.round(freq * seconds) / seconds
}

/** Steady drone that loops without a seam: frequency and vibrato fit a whole number of cycles in the loop. */
function loopDrone(freq, seconds, buzz = 0.25) {
  const f = snap(freq, seconds)
  const vib = snap(4.7, seconds)
  const n = Math.ceil(seconds * SR)
  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / SR
    const ph = TAU * f * t + 0.1 * Math.sin(TAU * vib * t)
    let s = Math.sin(ph)
    for (let h = 2; h <= 6; h++) s += (buzz / h) * Math.sin(h * ph + h)
    out[i] = s * 0.5
  }
  return out
}

function finish(dry, wetOpts) {
  const n = dry.length
  const three = new Float32Array(n * 3)
  three.set(dry, 0)
  three.set(dry, n)
  three.set(dry, n * 2)
  const wet = reverb(three, wetOpts)
  return wet.slice(n * 2, n * 3)
}

// ---------- World 1: dawn, East Asia inspired. D major pentatonic, plucked strings, wind chimes ----------
function world1() {
  const bpm = 60
  const L = 32 * (60 / bpm)
  const out = buf(L)
  const chords = [[50, 57, 62, 66], [47, 54, 57, 62], [43, 50, 59, 66], [45, 52, 57, 61]] // D, Bm, G(add F#), A
  chords.forEach((c, k) => c.forEach((m, j) => mixInto(out, pad(mtof(m), 9.5, { attack: 1.6, release: 2.2, cutoff: 1100 }), k * 8, 0.1 - j * 0.008, true)))
  play(out, bpm, [[0, 38, 7], [4, 45, 4], [8, 35, 7], [12, 42, 4], [16, 31, 7], [20, 38, 4], [24, 33, 7], [28, 40, 4]], (m, d, i) => pluck(mtof(m), d, { brightness: 0.25, sustain: 0.7, seed: 7 + i }), 0.5)
  play(out, bpm, [
    [0, 74, 3], [1.5, 78, 2], [3, 81, 3], [4, 78, 2], [6, 76, 2], [7, 74, 3], [8, 71, 3], [9.5, 74, 2], [11, 78, 3], [12, 76, 2], [14, 74, 2],
    [16, 81, 3], [17.5, 83, 2], [19, 81, 3], [20, 78, 2], [22, 76, 2], [23, 74, 3], [24, 78, 3], [25.5, 76, 2], [27, 74, 3], [28, 71, 3], [30, 69, 2],
  ], (m, d, i) => pluck(mtof(m), d + 1, { brightness: 0.62, sustain: 0.6, seed: 31 + i }), 0.55)
  // Wind chimes: soft glass notes on the pentatonic scale.
  play(out, bpm, [[2, 86], [2.4, 90], [10, 93], [10.3, 90], [18, 86], [18.5, 93], [26, 90], [26.3, 86], [26.7, 81]].map(([b, m]) => [b, m, 3, 0.7]), (m) => bell(mtof(m), 3.2, { decay: 1.2 }), 0.07)
  return finish(out, { wet: 0.3, room: 0.84, damp: 0.4 })
}

// ---------- World 2: golden afternoon, Europe inspired. Waltz, harp arpeggios, music box ----------
function world2() {
  const bpm = 96
  const L = 36 * (60 / bpm)
  const out = buf(L)
  const chords = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]] // C, G, Am, F
  chords.forEach((c, k) => c.forEach((m, j) => mixInto(out, pad(mtof(m + 12), 6.4, { attack: 0.9, release: 1.2, cutoff: 1500 }), k * 9 * (60 / bpm), 0.07 - j * 0.004, true)))
  // Harp: one arpeggio note per beat, root, upper third, upper fifth.
  const arp = []
  chords.forEach((c, k) => {
    for (let beat = 0; beat < 9; beat++) {
      const idx = [0, 1, 2, 1, 2, 1, 0, 1, 2][beat]
      arp.push([k * 9 + beat, c[idx] + (idx === 0 ? 12 : 24), 2, beat % 3 === 0 ? 1 : 0.7])
    }
  })
  play(out, bpm, arp, (m, d, i) => pluck(mtof(m), d, { brightness: 0.55, sustain: 0.55, seed: 11 + i }), 0.5)
  play(out, bpm, chords.flatMap((c, k) => [0, 3, 6].map((b) => [k * 9 + b, c[0] - 12, 2.5, b === 0 ? 1 : 0.6])), (m, d, i) => pluck(mtof(m), d, { brightness: 0.2, sustain: 0.6, seed: 3 + i }), 0.5)
  // Music box melody.
  play(out, bpm, [
    [0, 79, 1.5], [1.5, 76, 1.5], [3, 72, 3], [6, 76, 1.5], [7.5, 74, 1.5], [9, 71, 3], [12, 74, 1.5], [13.5, 79, 1.5], [15, 77, 3],
    [18, 76, 1.5], [19.5, 72, 1.5], [21, 69, 3], [24, 72, 1.5], [25.5, 77, 1.5], [27, 76, 3], [30, 74, 3], [33, 72, 3],
  ], (m) => bell(mtof(m), 1.6, { partials: [[1, 1, 1], [3, 0.35, 0.5], [6.1, 0.12, 0.25]], decay: 0.8 }), 0.12)
  return finish(out, { wet: 0.22, room: 0.78, damp: 0.45 })
}

// ---------- World 3: sunset, Africa inspired. Kalimba patterns, bass, soft drum and shaker. A minor pentatonic ----------
function world3() {
  const bpm = 100
  const L = 48 * (60 / bpm)
  const out = buf(L)
  const A = 57
  const pat = [
    [0, 0, 3, 0, 7, 0, 3, 0],
    [0, 0, 3, 0, 5, 0, 3, 7],
    [3, 0, 7, 0, 10, 0, 7, 3],
    [0, 0, 5, 0, 7, 0, 5, 3],
  ]
  const kal = []
  for (let bar = 0; bar < 12; bar++) {
    const p = pat[bar % 4]
    const lift = bar >= 4 && bar < 8 ? 5 : 0 // second section sits on D
    p.forEach((step, k) => {
      if (k % 2 === 0 || step) kal.push([bar * 4 + k * 0.5, A + 12 + step + lift, 1.2, k % 4 === 0 ? 1 : 0.65])
    })
  }
  play(out, bpm, kal, (m) => kalimba(mtof(m), 0.9), 0.35)
  const mel = [[2, 76], [3, 79], [6, 81], [7, 79], [10, 76], [14, 74], [18, 79], [19, 81], [22, 84], [23, 81], [26, 79], [30, 76], [34, 76], [35, 79], [38, 81], [42, 79], [44, 76], [46, 72]]
  play(out, bpm, mel.map(([b, m]) => [b, m + 12, 2, 0.8]), (m) => kalimba(mtof(m), 1.4), 0.3)
  // Bass on root and fifth of each section.
  const roots = [45, 45, 45, 50, 50, 45, 52, 45, 45, 50, 45, 45]
  play(out, bpm, roots.flatMap((r, bar) => [[bar * 4, r - 12, 1.4, 1], [bar * 4 + 2.5, r - 5, 1, 0.7]]), (m, d, i) => pluck(mtof(m), d, { brightness: 0.12, sustain: 0.6, seed: 9 + i }), 0.6)
  // Shaker on eighths, soft drum on beats 1 and 3.5.
  const shk = []
  for (let b = 0; b < 48; b += 0.5) shk.push([b, 0, 0.3, b % 1 === 0 ? 1 : 0.55])
  play(out, bpm, shk, (m, d, i) => noiseBurst(0.07, { band: [4500, 11000], decay: 0.4, seed: 100 + i }), 0.1)
  const dr = []
  for (let bar = 0; bar < 12; bar++) dr.push([bar * 4, 0, 1, 1], [bar * 4 + 2.5, 0, 1, 0.7])
  play(out, bpm, dr, () => thump(120, 62, 0.28), 0.4)
  mixInto(out, pad(mtof(57), 12, { attack: 3, release: 3.5, cutoff: 900 }), 0, 0.05, true)
  mixInto(out, pad(mtof(64), 12, { attack: 3, release: 3.5, cutoff: 900 }), 14.4, 0.05, true)
  mixInto(out, pad(mtof(62), 12, { attack: 3, release: 3.5, cutoff: 900 }), 14.4 * 2, 0.05, true)
  return finish(out, { wet: 0.2, room: 0.76, damp: 0.5 })
}

// ---------- World 4: blue hour, Americas inspired. Glass bells, felt piano, low pad, quiet fifths. D Dorian ----------
function world4() {
  const bpm = 56
  const L = 32 * (60 / bpm)
  const out = buf(L)
  const chords = [[38, 45, 50, 57, 64], [43, 50, 57, 62], [36, 43, 52, 55], [41, 48, 55, 60]]
  chords.forEach((c, k) => c.forEach((m, j) => mixInto(out, pad(mtof(m), 11, { attack: 2.6, release: 3, cutoff: 800 + j * 120 }), k * 8 * (60 / bpm), 0.085, true)))
  play(out, bpm, [
    [0, 74, 3], [2, 69, 2], [4, 72, 3], [6, 74, 2], [8, 71, 3], [10, 67, 2], [12, 71, 3], [14, 72, 2],
    [16, 67, 3], [18, 72, 2], [20, 76, 3], [22, 74, 2], [24, 69, 3], [26, 72, 2], [28, 74, 3], [30, 69, 2],
  ], (m, d, i) => pluck(mtof(m), d + 1.5, { brightness: 0.28, sustain: 0.8, seed: 51 + i }), 0.7)
  const r = rng(77)
  const sparkle = []
  for (let i = 0; i < 12; i++) sparkle.push([i * 2.6 + r() * 1.5, [86, 88, 91, 93, 98][Math.floor(r() * 5)], 3, 0.5 + r() * 0.5])
  play(out, bpm, sparkle, (m) => bell(mtof(m), 3.5, { partials: [[1, 1, 1], [2.4, 0.3, 0.5], [4.1, 0.12, 0.3]], decay: 1.3 }), 0.06)
  play(out, bpm, [[0, 26, 8], [8, 31, 8], [16, 24, 8], [24, 29, 8]], (m, d, i) => pluck(mtof(m), d, { brightness: 0.1, sustain: 0.8, seed: 70 + i }), 0.5)
  return finish(out, { wet: 0.36, room: 0.88, damp: 0.5 })
}

// ---------- World 5: monsoon dusk and night, Middle East and South Asia inspired. Hijaz scale on D, drone, plucked lute, frame drum ----------
function world5() {
  const bpm = 72
  const L = 40 * (60 / bpm)
  const out = buf(L)
  mixInto(out, loopDrone(mtof(38), L, 0.3), 0, 0.2, true)
  mixInto(out, loopDrone(mtof(45), L, 0.25), 0, 0.1, true)
  // Tanpura-like cycle: fifth, root, root, low root, every two beats.
  const cyc = []
  for (let k = 0; k < 20; k++) cyc.push([k * 2, [45, 50, 50, 38][k % 4], 4, 0.8])
  play(out, bpm, cyc, (m, d, i) => pluck(mtof(m), d, { brightness: 0.6, sustain: 0.85, seed: 5 + i }), 0.32)
  // Lute melody on Hijaz: D Eb F# G A Bb C.
  play(out, bpm, [
    [0, 74, 1.5], [1.5, 75, 0.5], [2, 78, 2], [4, 79, 1.5], [5.5, 78, 0.5], [6, 75, 2], [8, 74, 3],
    [12, 79, 1.5], [13.5, 81, 0.5], [14, 82, 2], [16, 81, 1.5], [17.5, 79, 0.5], [18, 78, 2], [20, 75, 1], [21, 74, 3],
    [24, 78, 1.5], [25.5, 79, 0.5], [26, 81, 2], [28, 82, 1.5], [29.5, 84, 0.5], [30, 82, 2], [32, 81, 2], [34, 78, 1], [35, 75, 1], [36, 74, 4],
  ], (m, d, i) => pluck(mtof(m), d + 1.2, { brightness: 0.55, sustain: 0.55, seed: 90 + i }), 0.55)
  // Frame drum: doum on 1, soft tek on the off beats.
  const fd = []
  for (let bar = 0; bar < 10; bar++) fd.push([bar * 4, 0, 1, 1], [bar * 4 + 1.5, 1, 0.5, 0.5], [bar * 4 + 2.5, 0, 1, 0.6], [bar * 4 + 3, 1, 0.5, 0.4])
  play(out, bpm, fd, (m, d, i) => (m === 0 ? thump(150, 80, 0.3, { decay: 0.4 }) : noiseBurst(0.06, { band: [1500, 6000], decay: 0.35, seed: 400 + i })), 0.34)
  const r = rng(5)
  const flies = []
  for (let i = 0; i < 10; i++) flies.push([i * 4 + r() * 2.5, [86, 89, 90, 93][Math.floor(r() * 4)], 3, 0.6])
  play(out, bpm, flies, (m) => bell(mtof(m), 2.6, { partials: [[1, 1, 1], [2.01, 0.25, 0.5]], decay: 0.9 }), 0.05)
  ;[[50, 0], [53, 13.3], [55, 26.7]].forEach(([m, t]) => mixInto(out, pad(mtof(m), 14, { attack: 3.5, release: 4, cutoff: 700 }), t, 0.045, true))
  return finish(out, { wet: 0.3, room: 0.84, damp: 0.42 })
}

export const WORLD_MUSIC = {
  w1: { make: world1, title: 'Dawn bridge', mood: 'calm and bright, plucked strings and wind chimes', bpm: 60, key: 'D major pentatonic' },
  w2: { make: world2, title: 'Golden afternoon', mood: 'warm, a gentle waltz with harp and music box', bpm: 96, key: 'C major' },
  w3: { make: world3, title: 'Sunset crossing', mood: 'warm and rhythmic, thumb-piano patterns', bpm: 100, key: 'A minor pentatonic' },
  w4: { make: world4, title: 'Blue hour snow', mood: 'quiet and wide, glass bells and felt piano', bpm: 56, key: 'D Dorian' },
  w5: { make: world5, title: 'Monsoon night', mood: 'deep and glowing, drone, lute and frame drum', bpm: 72, key: 'D Hijaz' },
}

export { db }
