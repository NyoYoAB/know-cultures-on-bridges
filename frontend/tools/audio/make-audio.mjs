// Build the game audio:  cd frontend/tools/audio && npm install && npm run build
// Output: frontend/src/assets/audio/music-w1..w5.mp3, sfx.mp3 (one sprite), audio-manifest.json
// The same input always gives the same files (seeded noise), so a re-run does not change them.

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MP3_DELAY, SR, buf, encodeMp3, lufs, mixInto, normalise, peak } from './dsp.mjs'
import { WORLD_MUSIC } from './music.mjs'
import { EFFECTS } from './sfx.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = join(here, '..', '..', 'src', 'assets', 'audio')
mkdirSync(outDir, { recursive: true })

const MUSIC_LUFS = -23
const MUSIC_KBPS = 56
const SFX_KBPS = 80
const GAP = 0.25 // seconds of silence between effects in the sprite

const manifest = { version: 1, sampleRate: SR, mp3DecoderDelaySamples: MP3_DELAY, music: {}, sfx: { file: 'sfx.mp3', sprite: {} } }
const db = (x) => 20 * Math.log10(x + 1e-12)

// Music loops
for (const [id, w] of Object.entries(WORLD_MUSIC)) {
  const x = normalise(w.make(), MUSIC_LUFS)
  const mp3 = encodeMp3(x, MUSIC_KBPS)
  const file = `music-${id}.mp3`
  writeFileSync(join(outDir, file), mp3)
  // Loop region for players that do not trim the MP3 delay: start after the delay, play exactly the loop length.
  manifest.music[id] = {
    file,
    title: w.title,
    mood: w.mood,
    bpm: w.bpm,
    key: w.key,
    seconds: +(x.length / SR).toFixed(3),
    loop: { startSec: +(MP3_DELAY / SR).toFixed(5), durationSec: +(x.length / SR).toFixed(5) },
    lufs: +lufs(x).toFixed(1),
    peakDb: +db(peak(x)).toFixed(1),
    bytes: mp3.length,
  }
  console.log(`${file}: ${(mp3.length / 1024).toFixed(0)} KB, ${(x.length / SR).toFixed(1)} s, ${lufs(x).toFixed(1)} LUFS, peak ${db(peak(x)).toFixed(1)} dB`)
}

// Effects sprite
const parts = EFFECTS.map((e) => ({ id: e.id, x: normalise(e.make(), e.lufs) }))
const total = parts.reduce((s, p) => s + p.x.length / SR + GAP, GAP)
const sprite = buf(total)
let t = GAP
for (const p of parts) {
  mixInto(sprite, p.x, t)
  // Howler sprite entries are [offsetMs, durationMs]. The 250 ms gap before each effect covers the MP3 decoder delay.
  manifest.sfx.sprite[p.id] = { startMs: Math.round(t * 1000), durationMs: Math.round((p.x.length / SR) * 1000), lufs: +lufs(p.x).toFixed(1), peakDb: +db(peak(p.x)).toFixed(1) }
  t += p.x.length / SR + GAP
}
const sfxMp3 = encodeMp3(sprite, SFX_KBPS)
writeFileSync(join(outDir, 'sfx.mp3'), sfxMp3)
manifest.sfx.seconds = +(sprite.length / SR).toFixed(3)
manifest.sfx.bytes = sfxMp3.length
console.log(`sfx.mp3: ${(sfxMp3.length / 1024).toFixed(0)} KB, ${(sprite.length / SR).toFixed(1)} s, ${EFFECTS.length} effects`)

writeFileSync(join(outDir, 'audio-manifest.json'), JSON.stringify(manifest, null, 2) + '\n')

// The same data as a script, so preview.html also works when it is opened from disk (no fetch needed).
writeFileSync(join(here, 'preview-data.js'), `window.AUDIO_MANIFEST = ${JSON.stringify(manifest)}\n`)
