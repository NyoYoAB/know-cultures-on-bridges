// Sound effects, made by code. One function per effect; each returns mono Float32 at 44.1 kHz.
// List from the plan (S-22): select, correct, wrong, hint, walk step, crossing sting, star, unlock, button.

import { SR, bell, buf, kalimba, lowpass, mixInto, mtof, noiseBurst, pad, pluck, thump } from './dsp.mjs'

const at = (out, src, t, g = 1) => mixInto(out, src, t, g)

/** UI tap: a short soft click with a woody body. */
function button() {
  const out = buf(0.14)
  at(out, noiseBurst(0.02, { band: [1800, 6000], decay: 0.5, seed: 1 }), 0, 0.5)
  at(out, thump(520, 300, 0.09, { decay: 0.3 }), 0, 0.6)
  return out
}

/** Choosing a word: a dry wooden tick, a bit higher than the button. */
function select() {
  const out = buf(0.22)
  at(out, thump(880, 520, 0.12, { decay: 0.3, click: 0.4 }), 0, 0.6)
  at(out, bell(mtof(84), 0.2, { partials: [[1, 0.6, 0.6], [2.4, 0.2, 0.3]] }), 0.01, 0.12)
  return out
}

/** Right answer: two rising bell notes (a fifth apart), warm and short. */
function correct() {
  const out = buf(1.0)
  at(out, bell(mtof(76), 0.9), 0, 0.5)
  at(out, bell(mtof(83), 0.9), 0.11, 0.45)
  at(out, bell(mtof(95), 0.5, { partials: [[1, 0.5, 0.6]] }), 0.11, 0.1)
  return out
}

/** Wrong answer: a soft low "bonk" with a small downward slide. It is gentle, not a buzzer. */
function wrong() {
  const out = buf(0.5)
  at(out, thump(230, 150, 0.4, { decay: 0.35 }), 0, 0.7)
  at(out, thump(172, 112, 0.35, { decay: 0.3 }), 0.09, 0.45)
  lowpass(out, 1800)
  return out
}

/** Hint: a little sparkle that runs upwards. */
function hint() {
  const out = buf(0.95)
  ;[84, 88, 91, 96].forEach((m, i) => at(out, bell(mtof(m), 0.7, { partials: [[1, 1, 1], [2.76, 0.25, 0.4]] }), i * 0.07, 0.38 - i * 0.04))
  return out
}

/** One footstep on a wooden plank: a knock and a short scuff. Quiet, so it can repeat. */
function step() {
  const out = buf(0.16)
  at(out, thump(190, 95, 0.12, { decay: 0.3, click: 0.3 }), 0, 0.7)
  at(out, noiseBurst(0.05, { band: [700, 3200], decay: 0.4, seed: 17 }), 0, 0.3)
  lowpass(out, 3500)
  return out
}

/** Crossing sting: a rising pentatonic arpeggio, a bloom of pad and a final chord (about 2.4 s). */
function sting() {
  const out = buf(2.6)
  const notes = [67, 71, 74, 79, 83, 86]
  notes.forEach((m, i) => at(out, pluck(mtof(m), 1.4, { brightness: 0.65, sustain: 0.6, seed: 30 + i }), i * 0.14, 0.55))
  ;[55, 62, 67, 71].forEach((m, i) => at(out, pad(mtof(m), 1.9, { attack: 0.15, release: 1.2, cutoff: 1800 }), 0.7, 0.22 - i * 0.02))
  ;[79, 86, 91].forEach((m, i) => at(out, bell(mtof(m), 1.6, { decay: 1.1 }), 0.84 + i * 0.03, 0.3))
  return out
}

/** Star earned: a bright shimmer with a quick glide of bell tones. */
function star() {
  const out = buf(1.2)
  ;[88, 91, 95, 100, 103].forEach((m, i) => at(out, bell(mtof(m), 0.9, { partials: [[1, 1, 1], [3.01, 0.3, 0.4]], decay: 0.9 }), i * 0.06, 0.34))
  at(out, noiseBurst(0.5, { band: [5000, 12000], decay: 0.5, seed: 5 }), 0.05, 0.05)
  return out
}

/** Unlock: a latch click and a rising two-note chime. */
function unlock() {
  const out = buf(1.1)
  at(out, thump(300, 140, 0.1, { decay: 0.3, click: 0.6 }), 0, 0.5)
  at(out, noiseBurst(0.03, { band: [2500, 8000], decay: 0.5, seed: 8 }), 0.0, 0.3)
  at(out, kalimba(mtof(72), 0.7), 0.12, 0.5)
  at(out, bell(mtof(79), 0.9), 0.3, 0.45)
  at(out, bell(mtof(91), 0.8, { partials: [[1, 0.6, 0.6]] }), 0.3, 0.1)
  return out
}

/** Effects in order, with a target loudness each (LUFS, ungated). */
export const EFFECTS = [
  { id: 'button', make: button, lufs: -21 },
  { id: 'select', make: select, lufs: -20 },
  { id: 'correct', make: correct, lufs: -17 },
  { id: 'wrong', make: wrong, lufs: -20 },
  { id: 'hint', make: hint, lufs: -19 },
  { id: 'step', make: step, lufs: -24 },
  { id: 'sting', make: sting, lufs: -16 },
  { id: 'star', make: star, lufs: -18 },
  { id: 'unlock', make: unlock, lufs: -18 },
]

export { SR }
