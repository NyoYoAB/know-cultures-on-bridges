// Bridge module for the scene engine (contract in engine.js):
//   createBridge(ctx) -> { show(spec), hide(), surfaceY(x), lightPlank(blankId), resetPlanks(), destroy() }
// show(spec) draws the bridge and returns anchor rectangles in design px (world space).
// The engine turns them into CSS px, follows camera moves and resizes, and calls onAnchors.

import { DECK } from '../engine/bridgeSlots.js'
import { hexToNumber, mix } from '../engine/color.js'
import { drawBridge } from './draw.js'
import { BRIDGE_TYPES, PLANK_HEIGHT, layoutBridge, surfaceY } from './geometry.js'
import { DRAWBRIDGE_LEG_MS, PLANK_LIGHT_MS } from './timing.js'

const easeOutBack = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2

export function createBridge(ctx) {
  const { PIXI, container, palette, animate, wake, isReduced } = ctx
  const root = new PIXI.Container()
  root.label = 'bridge'
  container.addChild(root)
  const layerNames = ['shadow', 'supports', 'deck', 'rails']
  const layers = Object.fromEntries(layerNames.map((n) => [n, new PIXI.Graphics()]))
  const planksHost = new PIXI.Container()
  // Order: shadow, supports, deck, planks, rails (rails and roof are in front of the planks).
  root.addChild(layers.shadow, layers.supports, layers.deck, planksHost, layers.rails)

  let type = null
  let moving = null // controller of a bridge that moves (the drawbridge)
  let openness = 0
  let rects = []
  const planks = new Map() // id -> { box, lit, glow, sparks, lit: bool }

  const wood = hexToNumber(palette.plank)
  const edge = mix(palette.shade, '#000000', 0.5)
  const accent = hexToNumber(palette.accent)

  function clear() {
    moving?.destroy()
    moving = null
    openness = 0
    for (const g of Object.values(layers)) g.clear()
    for (const p of planks.values()) p.box.destroy({ children: true })
    planks.clear()
    planksHost.removeChildren()
  }

  function slopePoly(r, bottomExtra = 0) {
    const yl = surfaceY(type, r.x) - r.y
    const yr = surfaceY(type, r.x + r.width) - r.y
    const h = PLANK_HEIGHT - 8
    return [0, yl, r.width, yr, r.width, yr + h + bottomExtra, 0, yl + h + bottomExtra]
  }

  function makePlank(r) {
    const box = new PIXI.Container()
    box.position.set(r.x, r.y)
    const poly = slopePoly(r)
    const glow = new PIXI.Graphics()
    glow.poly(slopePoly(r, 30)).fill({ color: accent, alpha: 0.35 })
    glow.alpha = 0
    glow.scale.set(1)
    const base = new PIXI.Graphics()
    base.poly(poly).fill(wood).stroke({ width: 3, color: edge, join: 'round' })
    // Wood grain
    for (let i = 1; i < 3; i++) {
      const y = i * ((PLANK_HEIGHT - 8) / 3)
      base.moveTo(8, poly[1] + y).lineTo(r.width - 8, poly[3] + y)
    }
    base.stroke({ width: 1.5, color: mix(palette.plank, '#000000', 0.25), alpha: 0.5 })
    // An empty plank shows a dashed inner line, a lit plank does not: the state is a shape, not only a colour.
    const empty = new PIXI.Graphics()
    const n = Math.max(2, Math.floor(r.width / 22))
    for (let i = 0; i < n; i++) {
      const x0 = 8 + (i * (r.width - 16)) / n
      const x1 = x0 + ((r.width - 16) / n) * 0.55
      const t0 = x0 / r.width
      const t1 = x1 / r.width
      empty.moveTo(x0, poly[1] + (poly[3] - poly[1]) * t0 + 8).lineTo(x1, poly[1] + (poly[3] - poly[1]) * t1 + 8)
    }
    empty.stroke({ width: 3, color: edge, alpha: 0.55, cap: 'round' })
    const lit = new PIXI.Graphics()
    lit.poly(poly).stroke({ width: 7, color: accent, join: 'round' })
    lit.poly(poly).stroke({ width: 2, color: 0xffffff, alpha: 0.8, join: 'round' })
    // Check mark in the top right corner.
    const cx = r.width - 22
    const cy = (poly[3] + poly[5]) / 2 - 6
    lit.circle(cx, cy, 13).fill(accent).stroke({ width: 2.5, color: edge })
    lit.moveTo(cx - 6, cy).lineTo(cx - 1.5, cy + 5).lineTo(cx + 7, cy - 5).stroke({ width: 3.2, color: 0xffffff, cap: 'round', join: 'round' })
    lit.visible = false
    const sparks = Array.from({ length: 6 }, () => {
      const s = new PIXI.Graphics()
      s.poly([0, -9, 4, 0, 0, 9, -4, 0]).fill(0xffffff).stroke({ width: 2, color: accent })
      s.visible = false
      return s
    })
    box.addChild(glow, base, empty, lit, ...sparks)
    planksHost.addChild(box)
    return { box, base, empty, lit, glow, sparks, isLit: false, w: r.width, h: PLANK_HEIGHT }
  }

  function tween(ms, update) {
    return new Promise((resolve) => {
      let t = 0
      animate((dt) => {
        t = Math.min(1, t + dt / ms)
        update(t)
        if (t >= 1) {
          resolve()
          return false
        }
        return true
      })
      wake()
    })
  }

  async function openTo(target) {
    const from = openness
    const set = (u) => {
      openness = u
      moving.setOpen(u)
      planksHost.alpha = 1 - u
    }
    if (isReduced()) return set(target)
    await tween(DRAWBRIDGE_LEG_MS, (t) => set(from + (target - from) * (t * t * (3 - 2 * t))))
  }

  return {
    /** Draw a bridge for the spec and return anchors (design px). */
    show(spec) {
      if (!BRIDGE_TYPES.includes(spec?.type)) throw new Error(`Unknown bridge type: ${spec?.type}. Use one of ${BRIDGE_TYPES.join(', ')}`)
      clear()
      type = spec.type
      moving = drawBridge(PIXI, type, palette, layers)
      rects = layoutBridge(spec)
      for (const r of rects) if (r.kind === 'blank') planks.set(r.id, makePlank(r))
      wake()
      return rects
    },

    hide() {
      clear()
      rects = []
      type = null
    },

    /** Walking line of the current bridge, for the character. Undefined when no bridge is shown. */
    surfaceY(x) {
      return type ? surfaceY(type, x) : undefined
    },

    /** Light a plank: glow, bounce, sparks, then a lasting check mark and a thick edge. Resolves when done. */
    async lightPlank(blankId) {
      const p = planks.get(blankId)
      if (!p) throw new Error(`Unknown plank: ${blankId}`)
      p.isLit = true
      p.lit.visible = true
      p.empty.visible = false
      if (isReduced()) {
        p.glow.alpha = 0.35
        wake()
        return
      }
      const r = rects.find((x) => x.id === blankId)
      const y0 = r.y
      p.sparks.forEach((s, i) => {
        s.visible = true
        s.alpha = 1
        s.position.set(p.w / 2, 18)
        s.rotation = i
      })
      await tween(PLANK_LIGHT_MS, (t) => {
        p.glow.alpha = (1 - t) * 0.9 + 0.35 * t
        p.glow.scale.set(1 + 0.12 * Math.sin(t * Math.PI), 1 + 0.5 * Math.sin(t * Math.PI))
        p.box.y = y0 - 14 * Math.sin(Math.min(1, t * 1.6) * Math.PI) * (1 - t * 0.4)
        p.lit.alpha = Math.min(1, t * 4)
        const k = easeOutBack(Math.min(1, t * 1.2))
        p.sparks.forEach((s, i) => {
          const a = (i / p.sparks.length) * Math.PI * 2 + 0.3
          s.position.set(p.w / 2 + Math.cos(a) * 60 * k, 18 + Math.sin(a) * 38 * k - 10 * t)
          s.alpha = 1 - t
          s.rotation = a + t * 3
        })
      })
      p.box.y = y0
      p.sparks.forEach((s) => (s.visible = false))
    },

    /** Back to empty planks (new attempt or replay). */
    resetPlanks() {
      for (const p of planks.values()) {
        p.isLit = false
        p.lit.visible = false
        p.empty.visible = true
        p.glow.alpha = 0
      }
      wake()
    },

    /** Open the drawbridge (the leaves rise; planks fade away). Resolves when open. A bridge that does not move ignores it. */
    async open() {
      if (!moving) return
      await openTo(1)
    },

    /** Close the drawbridge again. */
    async close() {
      if (!moving) return
      await openTo(0)
    },

    get isOpen() {
      return openness > 0.5
    },

    isLit: (id) => planks.get(id)?.isLit ?? false,
    get rects() {
      return rects
    },
    get type() {
      return type
    },
    destroy() {
      clear()
      root.destroy({ children: true })
    },
  }
}

export { DECK }
