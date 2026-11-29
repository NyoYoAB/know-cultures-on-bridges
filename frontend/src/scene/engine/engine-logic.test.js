import { describe, expect, it, vi } from 'vitest'
import { CAMERA_MAX, CAMERA_MIN, DESIGN, SPAN, createCamera, fitScene, parallaxOffset } from './camera.js'
import { hexToNumber, mix } from './color.js'
import { createEmitter } from './emitter.js'
import { MAX_STEP_MS, createLoop } from './loop.js'
import { HIGH_MAX_P90_MS, MEDIUM_MAX_P90_MS, TIERS, WARMUP_FRAMES, createFrameProbe, percentile, pickTier, resolutionFor } from './quality.js'
import { DECK, layoutSlots, toScreen } from './bridgeSlots.js'
import { PLACEHOLDER_WORLDS, ridgeline } from './worlds.js'

const frames = (ms, n) => Array.from({ length: n }, () => ms)

describe('quality probe', () => {
  it('picks high for a steady 60 fps', () => expect(pickTier(frames(16.7, 120))).toBe('high'))
  it('picks medium for about 45 fps', () => expect(pickTier(frames(22, 90))).toBe('medium'))
  it('picks low for about 25 fps', () => expect(pickTier(frames(40, 50))).toBe('low'))
  it('ignores a few slow frames (p90)', () => expect(pickTier([...frames(16.7, 110), ...frames(80, 8)])).toBe('high'))
  it('keeps medium when there are too few samples', () => expect(pickTier(frames(16, 5))).toBe('medium'))
  it('uses the documented thresholds', () => {
    expect(pickTier(frames(HIGH_MAX_P90_MS, 60))).toBe('high')
    expect(pickTier(frames(MEDIUM_MAX_P90_MS, 60))).toBe('medium')
    expect(pickTier(frames(MEDIUM_MAX_P90_MS + 1, 60))).toBe('low')
  })
  it('ends after 2 seconds and reports once', () => {
    const probe = createFrameProbe()
    let result = null
    let calls = 0
    for (let t = 0; t < 2400 + WARMUP_FRAMES * 16.7; t += 16.7) {
      const r = probe.add(16.7)
      if (r) {
        result = r
        calls++
      }
    }
    expect(result).toBe('high')
    expect(calls).toBe(1)
    expect(probe.done).toBe(true)
  })
  it('skips the first frames (shader compile) for time and samples', () => {
    const probe = createFrameProbe(400)
    for (let i = 0; i < WARMUP_FRAMES; i++) expect(probe.add(900)).toBe(null)
    let r = null
    for (let i = 0; i < 40 && !r; i++) r = probe.add(16.7)
    expect(r).toBe('high')
  })
  it('percentile handles empty input', () => expect(percentile([], 90)).toBe(0))
  it('caps resolution per tier and never goes below 1', () => {
    expect(resolutionFor('high', 3)).toBe(2)
    expect(resolutionFor('medium', 3)).toBe(1.5)
    expect(resolutionFor('low', 3)).toBe(1)
    expect(resolutionFor('high', 0.5)).toBe(1)
  })
  it('low tier has no water animation and no particles', () => {
    expect(TIERS.low.animatedWater).toBe(false)
    expect(TIERS.low.particleScale).toBe(0)
  })
})

describe('parallax and camera', () => {
  it('moves layers at different speeds', () => {
    const speeds = [0, 0.12, 0.3, 0.55, 1, 1.35]
    const offsets = speeds.map((s) => parallaxOffset(1, s))
    expect(new Set(offsets).size).toBe(speeds.length)
    expect(offsets[0]).toBeCloseTo(0)
    expect(offsets[4]).toBe(-SPAN)
    for (let i = 1; i < offsets.length; i++) expect(offsets[i]).toBeLessThan(offsets[i - 1])
  })
  it('fits the design height and centres horizontally', () => {
    const f = fitScene(DESIGN.width * 0.5, DESIGN.height * 0.5)
    expect(f.scale).toBeCloseTo(0.5)
    expect(f.x).toBeCloseTo(0)
    const phone = fitScene(390, 844)
    expect(phone.scale).toBeCloseTo(844 / 900)
    expect(phone.x).toBeLessThan(0)
  })
  it('pans smoothly and ends exactly at the target', () => {
    const cam = createCamera()
    cam.panTo(1, 1000)
    let last = 0
    for (let i = 0; i < 100; i++) {
      cam.update(16.7)
      expect(cam.x).toBeGreaterThanOrEqual(last)
      last = cam.x
    }
    expect(cam.x).toBe(1)
    expect(cam.moving).toBe(false)
  })
  it('snaps in reduced motion and stops a running pan when it turns on', () => {
    const cam = createCamera({ reducedMotion: true })
    cam.panTo(0.7, 1000)
    expect(cam.x).toBe(0.7)
    expect(cam.moving).toBe(false)
    const cam2 = createCamera()
    cam2.panTo(0.5, 1000)
    cam2.update(100)
    cam2.setReducedMotion(true)
    expect(cam2.x).toBe(0.5)
    expect(cam2.moving).toBe(false)
  })
  it('clamps the target to the camera limits', () => {
    const cam = createCamera({ reducedMotion: true })
    cam.panTo(5)
    expect(cam.x).toBe(CAMERA_MAX)
    cam.panTo(-5)
    expect(cam.x).toBe(CAMERA_MIN)
  })
})

describe('render loop', () => {
  function harness({ active, hidden = false }) {
    const queue = []
    const calls = { render: 0, step: 0 }
    let isHiddenNow = hidden
    const loop = createLoop({
      raf: (cb) => queue.push(cb),
      caf: () => {},
      step: () => (calls.step++, { draw: active.value, again: active.value }),
      render: () => calls.render++,
      isHidden: () => isHiddenNow,
    })
    const tick = (now = 16) => queue.splice(0).forEach((cb) => cb(now))
    return { loop, queue, calls, tick, setHidden: (v) => (isHiddenNow = v) }
  }
  it('renders while active and stops when nothing moves', () => {
    const active = { value: true }
    const h = harness({ active })
    h.loop.wake()
    h.tick(16)
    h.tick(32)
    expect(h.calls.render).toBe(2)
    active.value = false
    h.tick(48)
    expect(h.calls.render).toBe(2) // nothing changed in this frame: no draw
    expect(h.queue.length).toBe(0)
    expect(h.loop.running).toBe(false)
    h.tick(64)
    expect(h.calls.render).toBe(2) // idle: no more rendering
  })
  it('draws one frame for a single wake and then sleeps', () => {
    const h = harness({ active: { value: false } })
    h.loop.wake()
    h.tick()
    expect(h.calls.render).toBe(1)
    expect(h.loop.running).toBe(false)
  })
  it('does not render while the tab is hidden', () => {
    const h = harness({ active: { value: true }, hidden: true })
    h.loop.wake()
    expect(h.queue.length).toBe(0)
    expect(h.calls.render).toBe(0)
  })
  it('stops when the tab becomes hidden during a run, and restarts on wake', () => {
    const h = harness({ active: { value: true } })
    h.loop.wake()
    h.tick(16)
    h.setHidden(true)
    h.tick(32)
    expect(h.loop.running).toBe(false)
    expect(h.queue.length).toBe(0)
    h.setHidden(false)
    h.loop.wake()
    expect(h.loop.running).toBe(true)
  })
  it('clamps a long gap between frames', () => {
    const dts = []
    const queue = []
    const loop = createLoop({ raf: (cb) => queue.push(cb), caf: () => {}, step: (dt) => (dts.push(dt), { draw: true, again: true }), render: () => {} })
    loop.wake()
    queue.splice(0).forEach((cb) => cb(1000))
    queue.splice(0).forEach((cb) => cb(9000))
    expect(dts).toEqual([16.7, MAX_STEP_MS])
  })
  it('passes the real step of a slow frame (100 ms), not 50', () => {
    const dts = []
    const queue = []
    const loop = createLoop({ raf: (cb) => queue.push(cb), caf: () => {}, step: (dt) => (dts.push(dt), { draw: true, again: true }), render: () => {} })
    loop.wake()
    for (const t of [1000, 1100, 1200]) queue.splice(0).forEach((cb) => cb(t))
    expect(dts).toEqual([16.7, 100, 100])
  })
  it('clamps a 1 s gap (tab resume) to 250 ms', () => {
    const dts = []
    const queue = []
    const loop = createLoop({ raf: (cb) => queue.push(cb), caf: () => {}, step: (dt) => (dts.push(dt), { draw: true, again: true }), render: () => {} })
    loop.wake()
    queue.splice(0).forEach((cb) => cb(1000))
    queue.splice(0).forEach((cb) => cb(2000))
    expect(MAX_STEP_MS).toBe(250)
    expect(dts[1]).toBe(250)
  })
})

describe('anchors', () => {
  const spec = { slots: [{ id: 's', kind: 'sentence', weight: 3 }, { id: 'a' }, { id: 'b' }] }
  it('lays slots out left to right inside the deck, in proportion to weight', () => {
    const r = layoutSlots(spec)
    expect(r.map((x) => x.id)).toEqual(['s', 'a', 'b'])
    expect(r[0].x).toBe(DECK.x)
    expect(r[0].width).toBeGreaterThan(r[1].width * 2.5)
    for (let i = 1; i < r.length; i++) expect(r[i].x).toBeGreaterThanOrEqual(r[i - 1].x + r[i - 1].width)
    const last = r[r.length - 1]
    expect(last.x + last.width).toBeLessThanOrEqual(DECK.x + DECK.width + 0.001)
  })
  it('moves with the camera and scales with the viewport', () => {
    const rect = layoutSlots(spec)[1]
    const fit = fitScene(800, 450)
    const a = toScreen(rect, fit, 0)
    const b = toScreen(rect, fit, 100)
    expect(a.x - b.x).toBeCloseTo(100 * fit.scale)
    expect(a.width).toBeCloseTo(rect.width * fit.scale)
  })
  it('handles an empty bridge', () => expect(layoutSlots({})).toEqual([]))
})

describe('worlds and colour', () => {
  it('has five worlds with 5 to 7 layers, one bridge slot and a fixed sky', () => {
    expect(Object.keys(PLACEHOLDER_WORLDS)).toEqual(['w1', 'w2', 'w3', 'w4', 'w5'])
    for (const w of Object.values(PLACEHOLDER_WORLDS)) {
      expect(w.layers.length).toBeGreaterThanOrEqual(5)
      expect(w.layers.length).toBeLessThanOrEqual(7)
      expect(w.layers.filter((l) => l.kind === 'bridge')).toHaveLength(1)
      expect(w.layers[0]).toMatchObject({ kind: 'sky', speed: 0 })
      const speeds = w.layers.map((l) => l.speed)
      expect(speeds).toEqual([...speeds].sort((a, b) => a - b))
    }
  })
  it('makes the same ridgeline for the same seed and values inside 0..1', () => {
    const a = ridgeline(5, 40, 0.5, 0.1)
    expect(ridgeline(5, 40, 0.5, 0.1)).toEqual(a)
    expect(ridgeline(6, 40, 0.5, 0.1)).not.toEqual(a)
    for (const y of a) {
      expect(y).toBeGreaterThan(0.39)
      expect(y).toBeLessThan(0.61)
    }
  })
  it('mixes colours', () => {
    expect(mix('#000000', '#ffffff', 0.5)).toBe(0x808080)
    expect(mix('#112233', '#445566', 0)).toBe(hexToNumber('#112233'))
  })
})

describe('emitter', () => {
  it('subscribes, emits and unsubscribes', () => {
    const e = createEmitter()
    const fn = vi.fn()
    const off = e.on(fn)
    e.emit(1)
    off()
    e.emit(2)
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith(1)
  })
})
