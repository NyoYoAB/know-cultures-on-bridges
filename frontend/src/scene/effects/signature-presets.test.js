import { describe, expect, it } from 'vitest'
import { TIERS } from '../engine/quality.js'
import { PLACEHOLDER_WORLDS } from '../engine/worlds.js'
import { RAINBOW, SIGNATURE, burstPlan, countFor, lanternAt, lanternPlan, lightString, phase, pulse, rainbowSweep, signatureFor, sparkAt, variantFor } from './signature-presets.js'

describe('signature moments', () => {
  it('has one moment per world, as in the world bible', () => {
    expect(Object.keys(SIGNATURE)).toEqual(['w1', 'w2', 'w3', 'w4', 'w5'])
    expect(SIGNATURE.w1.id).toBe('lanterns-rise')
    expect(SIGNATURE.w2.id).toBe('rainbow')
    expect(SIGNATURE.w3.id).toBe('falls-sunset')
    expect(SIGNATURE.w4.id).toBe('fog-clears')
    expect(SIGNATURE.w5.id).toBe('festival-of-lights')
    for (const id of Object.keys(PLACEHOLDER_WORLDS)) expect(() => signatureFor(id)).not.toThrow()
    expect(() => signatureFor('w9')).toThrow()
  })
  it('keeps every moment short, and the calm and light versions no longer than the full one', () => {
    for (const s of Object.values(SIGNATURE)) {
      expect(s.seconds.full).toBeLessThanOrEqual(12)
      expect(s.seconds.light).toBeLessThanOrEqual(s.seconds.full)
      expect(s.seconds.calm).toBeLessThanOrEqual(s.seconds.full)
      expect(s.seconds.calm).toBeGreaterThanOrEqual(4)
    }
  })
  it('picks the calm version for reduced motion on every tier, light on the low tier, full otherwise', () => {
    for (const t of Object.values(TIERS)) expect(variantFor(t, true)).toBe('calm')
    expect(variantFor(TIERS.low, false)).toBe('light')
    expect(variantFor(TIERS.medium, false)).toBe('full')
    expect(variantFor(TIERS.high, false)).toBe('full')
  })
  it('uses fewer particles on medium and a small fixed number of still items in light and calm', () => {
    expect(countFor(40, 'full', TIERS.high)).toBe(40)
    expect(countFor(40, 'full', TIERS.medium)).toBe(20)
    expect(countFor(40, 'light', TIERS.low)).toBe(8)
    expect(countFor(40, 'calm', TIERS.high)).toBe(8)
  })
})

describe('maths', () => {
  it('phase and pulse are smooth and bounded', () => {
    expect(phase(0, 1, 2)).toBe(0)
    expect(phase(3, 1, 2)).toBe(1)
    expect(phase(1.5, 1, 2)).toBeCloseTo(0.5)
    expect(pulse(0, 1, 2, 5, 6)).toBe(0)
    expect(pulse(3, 1, 2, 5, 6)).toBe(1)
    expect(pulse(7, 1, 2, 5, 6)).toBe(0)
  })
  it('makes the same lanterns for the same seed, and they rise and fade out', () => {
    expect(lanternPlan(10, 3)).toEqual(lanternPlan(10, 3))
    const l = lanternPlan(5, 3)[2]
    expect(lanternAt(l, l.delay - 0.1)).toBe(null)
    const early = lanternAt(l, l.delay + 1)
    const late = lanternAt(l, l.delay + 7)
    expect(late.y).toBeLessThan(early.y)
    expect(early.alpha).toBeGreaterThan(0.5)
    expect(lanternAt(l, l.delay + 9).alpha).toBe(0)
  })
  it('sweeps the rainbow from left to right in order', () => {
    expect(rainbowSweep(0)).toBeCloseTo(Math.PI)
    expect(rainbowSweep(1)).toBeCloseTo(2 * Math.PI)
    expect(rainbowSweep(0.3)).toBeGreaterThan(rainbowSweep(0.2))
    expect(RAINBOW.colours).toHaveLength(7)
    expect(RAINBOW.colours[0]).not.toBe(RAINBOW.colours[6])
  })
  it('spaces festival bursts so that the sky never flashes more than 3 times per second', () => {
    const delays = burstPlan(10).map((b) => b.delay).sort((a, b) => a - b)
    const window = (t) => delays.filter((d) => d >= t && d < t + 1).length
    for (let t = 0; t < 10; t += 0.25) expect(window(t)).toBeLessThanOrEqual(3)
  })
  it('flies sparks out and fades them', () => {
    const b = burstPlan(1)[0]
    expect(sparkAt(b, 0, -0.1)).toBe(null)
    const a = sparkAt(b, 0, 0.3)
    const c = sparkAt(b, 0, 1.2)
    expect(Math.hypot(c.x - b.x, c.y - b.y)).toBeGreaterThan(Math.hypot(a.x - b.x, a.y - b.y))
    expect(sparkAt(b, 0, 2.1).alpha).toBeLessThan(a.alpha)
    expect(sparkAt(b, 0, 2.5)).toBe(null)
  })
  it('lays a light string with a sag and switches bulbs on from left to right', () => {
    const s = lightString(0, 1000, 200, 50, 11)
    expect(s[0].x).toBe(0)
    expect(s[10].x).toBe(1000)
    expect(s[5].y).toBeGreaterThan(s[0].y)
    for (let i = 1; i < s.length; i++) expect(s[i].onAt).toBeGreaterThan(s[i - 1].onAt)
  })
})
