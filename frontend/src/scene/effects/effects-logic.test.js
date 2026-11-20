import { describe, expect, it } from 'vitest'
import { TIERS } from '../engine/quality.js'
import { PLACEHOLDER_WORLDS } from '../engine/worlds.js'
import { SKY_BY_TIME, cloudMotion, skyFor } from './sky-presets.js'
import { AREA, WEATHER_PRESETS, createParticles, particleAlpha, particleCount, stepParticles } from './weather-presets.js'
import { reflectionScale } from './water.js'

const BIBLE_WEATHER = ['petals-mist', 'drizzle-sun', 'dust-haze', 'fog-snow', 'monsoon-fireflies']

describe('weather presets', () => {
  it('has the five bible presets', () => expect(Object.keys(WEATHER_PRESETS).sort()).toEqual([...BIBLE_WEATHER].sort()))
  it('uses a preset in every world', () => {
    const used = Object.values(PLACEHOLDER_WORLDS).map((w) => w.weather)
    expect(used).toEqual(BIBLE_WEATHER)
  })
  it('scales the particle count with the tier and gives none on low', () => {
    for (const p of Object.values(WEATHER_PRESETS)) {
      for (const e of p.emitters) {
        expect(particleCount(e, TIERS.high)).toBe(e.count)
        expect(particleCount(e, TIERS.medium)).toBe(Math.round(e.count * 0.5))
        expect(particleCount(e, TIERS.low)).toBe(0)
      }
    }
  })
  it('keeps the particle budget small (GPU friendly)', () => {
    for (const p of Object.values(WEATHER_PRESETS)) {
      const total = p.emitters.reduce((s, e) => s + e.count, 0)
      expect(total).toBeLessThanOrEqual(220)
    }
  })
  it('makes the same particles for the same seed', () => {
    const e = WEATHER_PRESETS['petals-mist'].emitters[0]
    const a = createParticles(e, 20, 5)
    const b = createParticles(e, 20, 5)
    expect(Array.from(a.x)).toEqual(Array.from(b.x))
  })
  it('moves particles and wraps them inside the area', () => {
    for (const p of Object.values(WEATHER_PRESETS)) {
      for (const e of p.emitters) {
        const s = createParticles(e, 60, 9)
        const y0 = Array.from(s.y)
        for (let i = 0; i < 600; i++) stepParticles(s, e, 16.7)
        expect(Array.from(s.y)).not.toEqual(y0)
        for (let i = 0; i < s.n; i++) {
          expect(s.x[i]).toBeGreaterThanOrEqual(AREA.x0 - 1)
          expect(s.x[i]).toBeLessThanOrEqual(AREA.x1 + 1)
          expect(s.y[i]).toBeGreaterThanOrEqual(AREA.y0 - 1)
          expect(s.y[i]).toBeLessThanOrEqual(AREA.y1 + 1)
        }
      }
    }
  })
  it('does not jump after a long pause (dt is clamped)', () => {
    const e = WEATHER_PRESETS['drizzle-sun'].emitters[0]
    const s = createParticles(e, 1, 2)
    const y = s.y[0]
    stepParticles(s, e, 5000)
    expect(Math.abs(s.y[0] - y)).toBeLessThan(e.vy[1] * 0.06 + 1 + (AREA.y1 - AREA.y0))
    expect(s.t).toBeLessThanOrEqual(0.05)
  })
  it('makes fireflies blink between dim and bright', () => {
    const e = WEATHER_PRESETS['monsoon-fireflies'].emitters.find((x) => x.blinkHz)
    const s = createParticles(e, 1, 3)
    const seen = []
    for (let i = 0; i < 400; i++) {
      stepParticles(s, e, 20)
      seen.push(particleAlpha(s, e, 0))
    }
    expect(Math.max(...seen) - Math.min(...seen)).toBeGreaterThan(0.3)
  })
})

describe('sky and water by tier', () => {
  it('has a sky look for each world time of day', () => {
    for (const w of Object.values(PLACEHOLDER_WORLDS)) expect(skyFor(w.timeOfDay)).toBe(SKY_BY_TIME[w.timeOfDay])
    expect(() => skyFor('noon')).toThrow()
  })
  it('shows stars only at blue hour and night', () => {
    expect(SKY_BY_TIME.dawn.stars).toBe(0)
    expect(SKY_BY_TIME.night.stars).toBeGreaterThan(SKY_BY_TIME['blue-hour'].stars)
  })
  it('moves clouds only when motion is allowed and the tier is not low', () => {
    expect(cloudMotion(TIERS.high, false)).toBe(true)
    expect(cloudMotion(TIERS.high, true)).toBe(false)
    expect(cloudMotion(TIERS.low, false)).toBe(false)
  })
  it('has no reflection on low, a cheaper one on medium', () => {
    expect(reflectionScale(TIERS.low)).toBe(0)
    expect(reflectionScale(TIERS.medium)).toBeLessThan(reflectionScale(TIERS.high))
    expect(reflectionScale(TIERS.medium)).toBeGreaterThan(0)
  })
})
