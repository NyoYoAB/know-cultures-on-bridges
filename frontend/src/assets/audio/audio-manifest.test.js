import { readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const dir = new URL('./', import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('audio-manifest.json', dir), 'utf8'))
const EFFECT_IDS = ['button', 'select', 'correct', 'wrong', 'hint', 'step', 'sting', 'star', 'unlock']

describe('audio manifest (S-22)', () => {
  it('has one loop per world, w1 to w5', () => expect(Object.keys(manifest.music)).toEqual(['w1', 'w2', 'w3', 'w4', 'w5']))
  it('has all nine effects in one sprite file', () => {
    expect(Object.keys(manifest.sfx.sprite)).toEqual(EFFECT_IDS)
    expect(manifest.sfx.file).toBe('sfx.mp3')
  })
  it('keeps the files and the manifest in step (size on disk equals size in the manifest)', () => {
    for (const m of Object.values(manifest.music)) expect(statSync(new URL(m.file, dir)).size).toBe(m.bytes)
    expect(statSync(new URL(manifest.sfx.file, dir)).size).toBe(manifest.sfx.bytes)
  })
  it('normalises music loudness to -23 LUFS within 1 LU and keeps peaks under -1 dBFS', () => {
    for (const m of Object.values(manifest.music)) {
      expect(Math.abs(m.lufs + 23)).toBeLessThanOrEqual(1)
      expect(m.peakDb).toBeLessThanOrEqual(-1)
    }
  })
  it('keeps every effect between -25 and -15 LUFS with a peak under -1 dBFS', () => {
    for (const s of Object.values(manifest.sfx.sprite)) {
      expect(s.lufs).toBeGreaterThanOrEqual(-25)
      expect(s.lufs).toBeLessThanOrEqual(-15)
      expect(s.peakDb).toBeLessThanOrEqual(-1)
    }
  })
  it('puts effects in order without overlap', () => {
    let end = 0
    for (const s of Object.values(manifest.sfx.sprite)) {
      expect(s.startMs).toBeGreaterThanOrEqual(end)
      end = s.startMs + s.durationMs
    }
    expect(end / 1000).toBeLessThanOrEqual(manifest.sfx.seconds)
  })
  it('defines a loop region that skips the MP3 decoder delay and fits the file', () => {
    for (const m of Object.values(manifest.music)) {
      expect(m.loop.startSec).toBeCloseTo(manifest.mp3DecoderDelaySamples / manifest.sampleRate, 4)
      expect(m.loop.durationSec).toBeCloseTo(m.seconds, 3)
      expect(m.seconds).toBeGreaterThan(20)
    }
  })
  it('stays inside the audio budget: each loop at most 300 KB, all music at most 1.2 MB', () => {
    const sizes = Object.values(manifest.music).map((m) => m.bytes)
    for (const b of sizes) expect(b).toBeLessThanOrEqual(300 * 1024)
    expect(sizes.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(1.2 * 1024 * 1024)
    expect(manifest.sfx.bytes).toBeLessThanOrEqual(150 * 1024)
  })
})
