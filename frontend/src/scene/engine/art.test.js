import { describe, expect, it } from 'vitest'
import manifest from '../../assets/worlds/art-manifest.json'
import { artNameFor, artScale, worldArtFiles } from './art.js'
import { TIERS } from './quality.js'
import { PLACEHOLDER_WORLDS } from './worlds.js'

describe('world art', () => {
  it('maps layer definitions to art layers', () => {
    const [sky, far, mid, water, bridge, fore] = PLACEHOLDER_WORLDS.w1.layers
    expect([sky, far, mid, water, bridge, fore].map(artNameFor)).toEqual([null, 'far', 'mid', null, null, 'foreground'])
  })
  it('uses 2x files only for sharp screens on high and medium tiers', () => {
    expect(artScale(2, TIERS.high)).toBe('2x')
    expect(artScale(2, TIERS.medium)).toBe('2x')
    expect(artScale(2, TIERS.low)).toBe('1x')
    expect(artScale(1, TIERS.high)).toBe('1x')
  })
  it('has far, mid and foreground tiles at 1x and 2x for all five worlds', () => {
    for (const w of ['w1', 'w2', 'w3', 'w4', 'w5']) {
      for (const scale of ['1x', '2x']) {
        const files = worldArtFiles(w, scale)
        expect(Object.keys(files).sort()).toEqual(['far', 'foreground', 'mid'])
        for (const f of Object.values(files)) expect(f.url).toMatch(/\.webp/)
      }
    }
  })
  it('returns null for a world without art', () => expect(worldArtFiles('w9', '1x')).toBe(null))
  it('keeps every world under the 1.5 MB budget at both scales', () => {
    for (const w of ['w1', 'w2', 'w3', 'w4', 'w5']) {
      expect(manifest.worlds[w].bytes['1x']).toBeLessThanOrEqual(1.5 * 1024 * 1024)
      expect(manifest.worlds[w].bytes['2x']).toBeLessThanOrEqual(1.5 * 1024 * 1024)
    }
  })
  it('keeps tiles inside the texture size limit of small phones (4096 px)', () => {
    for (const w of Object.values(manifest.worlds)) {
      for (const l of Object.values(w.layers)) expect(l.width * 2).toBeLessThanOrEqual(4096)
    }
  })
})
