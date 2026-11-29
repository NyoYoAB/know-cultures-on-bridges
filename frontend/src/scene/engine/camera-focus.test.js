import { describe, expect, it } from 'vitest'
import { SPAN, fitScene, focusCamera } from './camera.js'
import { layoutBridge } from '../bridges/geometry.js'
import { toScreen } from './bridgeSlots.js'

const spec = { type: 'stone-arch', slots: [{ id: 's1', kind: 'sentence', weight: 3 }, { id: 'b1' }, { id: 'b2' }, { id: 'b3' }] }
const rects = layoutBridge(spec)
const sentence = rects[0]

function visible(view, cam01) {
  const fit = fitScene(view.w, view.h)
  return rects.map((r) => {
    const s = toScreen(r, fit, cam01 * SPAN)
    return { id: r.id, left: s.x, right: s.x + s.width, fits: s.x >= 0 && s.x + s.width <= view.w }
  })
}

describe('focusCamera', () => {
  it('leaves the camera where it is when the anchors already fit', () => {
    const view = { w: 1280, h: 800 }
    const fit = fitScene(view.w, view.h)
    expect(focusCamera({ anchors: [sentence, rects[1]], fit, viewW: view.w, current01: 0 })).toBe(0) // already fits: no move
    const cam = focusCamera({ anchors: [sentence], fit, viewW: view.w, current01: 0.2 })
    expect(visible(view, cam)[0].fits).toBe(true)
  })
  it('keeps the sentence in view when the camera is asked for the last plank (1280 x 800)', () => {
    const view = { w: 1280, h: 800 }
    const fit = fitScene(view.w, view.h)
    const cam = focusCamera({ anchors: [sentence, rects[3]], fit, viewW: view.w, current01: 0.5 })
    const v = visible(view, cam)
    expect(v[0].fits).toBe(true)
    expect(v[3].fits).toBe(true)
  })
  it('works on a phone in portrait: the sentence wins when everything cannot fit', () => {
    const view = { w: 390, h: 800 }
    const fit = fitScene(view.w, view.h)
    const cam = focusCamera({ anchors: [sentence, rects[3]], fit, viewW: view.w, current01: 0.4 })
    const v = visible(view, cam)
    expect(v[0].left).toBeGreaterThanOrEqual(15.9) // the margin
    expect(cam).toBeLessThan(0) // the camera goes left of the start to bring the sentence into view
  })
  it('keeps the camera inside its limits and handles no anchors', () => {
    const fit = fitScene(1280, 800)
    expect(focusCamera({ anchors: [], fit, viewW: 1280, current01: 0.3 })).toBe(0.3)
    const c = focusCamera({ anchors: [{ x: 5000, width: 100 }], fit, viewW: 1280 })
    expect(c).toBeLessThanOrEqual(1)
    expect(c).toBeGreaterThanOrEqual(-1)
  })
  it('moves as little as possible', () => {
    const view = { w: 1280, h: 800 }
    const fit = fitScene(view.w, view.h)
    const near = focusCamera({ anchors: [sentence, rects[1]], fit, viewW: view.w, current01: 0.05 })
    expect(Math.abs(near - 0.05)).toBeLessThan(0.2)
  })
})
