import { describe, expect, it } from 'vitest'
import { BODY, DURATION, GAITS, armPoints, createScarf, cycleTime, evalPose, footPath, solveLeg, stepScarf, walkDuration } from './rig.js'

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

describe('foot path and IK', () => {
  it('moves the stance foot back at exactly the ground speed (no foot sliding)', () => {
    for (const g of [GAITS.walk, GAITS.run]) {
      const T = cycleTime(g)
      let prev = null
      let maxSlide = 0
      for (let t = 0; t < T * 0.999 * g.duty; t += 0.002) {
        const f = footPath(g, t / T)
        const world = f.x + g.speed * t
        if (prev !== null) maxSlide = Math.max(maxSlide, Math.abs(world - prev))
        prev = world
      }
      expect(maxSlide).toBeLessThan(0.05)
    }
  })
  it('lifts the swing foot and puts it down where the stance began', () => {
    const g = GAITS.walk
    expect(footPath(g, g.duty + (1 - g.duty) / 2).y).toBeLessThan(-g.lift * 0.9)
    expect(footPath(g, 0.9999).x).toBeCloseTo(g.stride / 2, 0)
    expect(footPath(g, 0).x).toBeCloseTo(g.stride / 2, 5)
  })
  it('keeps bone lengths and puts the knee in front', () => {
    const hip = { x: 0, y: -40 }
    for (const fx of [-18, 0, 18]) {
      const foot = { x: fx, y: 0 }
      const { knee, reach } = solveLeg(hip, foot)
      expect(reach).toBe(true)
      expect(dist(hip, knee)).toBeCloseTo(BODY.thigh, 4)
      expect(dist(knee, foot)).toBeCloseTo(BODY.shin, 4)
      expect(knee.x).toBeGreaterThanOrEqual((hip.x + foot.x) / 2 - 1e-6)
    }
  })
  it('straightens the leg when the foot is out of reach', () => {
    const { reach, knee } = solveLeg({ x: 0, y: -40 }, { x: 80, y: 0 })
    expect(reach).toBe(false)
    expect(Number.isFinite(knee.x)).toBe(true)
  })
  it('hangs the arm down at angle 0', () => {
    const { elbow } = armPoints({ x: 0, y: -70 }, 0, 0)
    expect(elbow.x).toBeCloseTo(0)
    expect(elbow.y).toBeCloseTo(-70 + BODY.upperArm)
  })
})

describe('poses', () => {
  const finite = (p) => JSON.stringify(p).indexOf('null') === -1 && !JSON.stringify(p).includes('NaN')

  it('gives finite joints for every animation over time', () => {
    for (const a of ['idle', 'walk', 'run', 'cheer', 'stumble']) {
      for (let t = 0; t < 4; t += 0.05) expect(finite(evalPose(a, t))).toBe(true)
    }
  })
  it('keeps the walking feet on or above the ground and the legs reachable', () => {
    for (const a of ['walk', 'run']) {
      for (let t = 0; t < 3; t += 0.02) {
        const p = evalPose(a, t)
        for (const leg of p.legs) {
          expect(leg.foot.y).toBeLessThanOrEqual(0.001)
          expect(dist(leg.hip, leg.knee)).toBeCloseTo(BODY.thigh, 3)
          expect(dist(leg.knee, leg.foot)).toBeCloseTo(BODY.shin, 3)
        }
      }
    }
  })
  it('walks with one foot always planted', () => {
    for (let t = 0; t < 3; t += 0.02) expect(evalPose('walk', t).legs.some((l) => l.stance)).toBe(true)
  })
  it('runs with a flight phase (both feet off the ground at some moment)', () => {
    let flight = false
    for (let t = 0; t < 2; t += 0.01) if (evalPose('run', t).legs.every((l) => !l.stance)) flight = true
    expect(flight).toBe(true)
  })
  it('idle breathes: the head moves a little', () => {
    const ys = []
    for (let t = 0; t < 4; t += 0.1) ys.push(evalPose('idle', t).head.y)
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(0.4)
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(5)
  })
  it('cheer jumps up and lands', () => {
    const ys = []
    for (let t = 0; t <= DURATION.cheer; t += 0.02) ys.push(evalPose('cheer', t).bobY)
    expect(Math.min(...ys)).toBeLessThan(-25)
    expect(Math.abs(ys[ys.length - 1])).toBeLessThan(6)
  })
  it('cheer raises both hands above the head', () => {
    const p = evalPose('cheer', 0.3)
    for (const a of p.arms) expect(a.hand.y).toBeLessThan(p.head.y + 10)
  })
  it('stumble leans forward and recovers to upright', () => {
    let maxLean = 0
    for (let t = 0; t <= DURATION.stumble; t += 0.02) maxLean = Math.max(maxLean, evalPose('stumble', t).lean)
    expect(maxLean).toBeGreaterThan(0.4)
    expect(Math.abs(evalPose('stumble', DURATION.stumble).lean)).toBeLessThan(0.02)
    expect(Math.abs(evalPose('stumble', 0).lean)).toBeLessThan(0.02)
  })
  it('blinks briefly', () => {
    let blinks = 0
    for (let t = 0; t < 7; t += 0.02) blinks += evalPose('idle', t).blink
    expect(blinks).toBeGreaterThan(0)
    expect(blinks).toBeLessThan(25)
  })
  it('walk duration grows with distance and has a floor', () => {
    expect(walkDuration(10)).toBe(0.3)
    expect(walkDuration(600)).toBeCloseTo(5)
  })
})

describe('scarf', () => {
  it('keeps segment lengths close to constant while the neck moves', () => {
    const s = createScarf()
    for (let i = 0; i < 300; i++) stepScarf(s, { x: i * 2, y: Math.sin(i / 10) * 4 }, 1 / 60, { x: -400, y: 0 })
    for (let i = 1; i < s.pts.length; i++) expect(Math.abs(dist(s.pts[i], s.pts[i - 1]) - s.segment)).toBeLessThan(s.segment * 0.35)
  })
  it('trails behind a neck that moves right', () => {
    const s = createScarf()
    for (let i = 0; i < 240; i++) stepScarf(s, { x: i * 2, y: 0 }, 1 / 60, { x: -500, y: 0 })
    expect(s.pts[s.pts.length - 1].x).toBeLessThan(s.pts[0].x - 10)
  })
  it('hangs down with gravity when nothing moves', () => {
    const s = createScarf()
    for (let i = 0; i < 300; i++) stepScarf(s, { x: 0, y: 0 }, 1 / 60)
    expect(s.pts[s.pts.length - 1].y).toBeGreaterThan(20)
  })
})
