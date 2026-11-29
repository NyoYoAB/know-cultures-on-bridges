// Placeholder bridge and character, drawn with Pixi Graphics. They make the engine contract testable.
// S-18 (bridges) and S-17 (character) replace them through the `bridge` and `character` factories
// that createSceneEngine accepts. The module contract is described in engine.js.

import { DECK, layoutSlots } from './bridgeSlots.js'
import { hexToNumber, mix } from './color.js'

export function createPlaceholderBridge(ctx) {
  const { PIXI, container, palette } = ctx
  const g = new PIXI.Graphics()
  container.addChild(g)
  let rects = []
  return {
    /** Draw the bridge and return anchor rectangles in design px (world space). */
    show(spec) {
      rects = layoutSlots(spec)
      g.clear()
      const wood = hexToNumber(palette.plank)
      const dark = mix(palette.plank, '#000000', 0.55)
      // Supports
      for (const x of [DECK.x + 60, DECK.x + DECK.width * 0.5, DECK.x + DECK.width - 60]) {
        g.rect(x - 14, DECK.y + DECK.height, 28, 340).fill(dark)
      }
      // Deck beam and rail
      g.roundRect(DECK.x - 30, DECK.y + DECK.height - 10, DECK.width + 60, 22, 10).fill(dark)
      g.roundRect(DECK.x - 30, DECK.y - 40, DECK.width + 60, 10, 5).fill(dark)
      for (let x = DECK.x - 20; x <= DECK.x + DECK.width + 20; x += 94) g.rect(x, DECK.y - 40, 8, 46).fill(dark)
      // One plank per blank. Sentences have no plank: their text is in the DOM layer.
      for (const r of rects) {
        if (r.kind !== 'blank') continue
        g.roundRect(r.x, r.y, r.width, r.height, 10).fill(wood).stroke({ width: 3, color: dark })
      }
      return rects
    },
    hide() {
      g.clear()
      rects = []
    },
    get rects() {
      return rects
    },
    destroy() {
      g.destroy()
    },
  }
}

export function createPlaceholderCharacter(ctx) {
  const { PIXI, container, palette, animate, wake, isReduced } = ctx
  const body = new PIXI.Container()
  const g = new PIXI.Graphics()
  g.circle(0, -46, 20).fill(0xf3d2a8).stroke({ width: 3, color: 0x2b1b12 })
  g.roundRect(-16, -26, 32, 44, 14).fill(hexToNumber(palette.accent)).stroke({ width: 3, color: 0x2b1b12 })
  g.rect(-14, 18, 10, 18).fill(0x2b1b12)
  g.rect(4, 18, 10, 18).fill(0x2b1b12)
  body.addChild(g)
  body.position.set(DECK.x + 20, DECK.y)
  container.addChild(body)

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

  return {
    place(point) {
      body.position.set(point.x, point.y ?? DECK.y)
      wake()
    },
    async walkTo(point) {
      const x1 = point.x
      const y = point.y ?? DECK.y
      if (isReduced()) {
        await tween(140, (t) => (body.alpha = 1 - t))
        body.position.set(x1, y)
        await tween(140, (t) => (body.alpha = t))
        return
      }
      const x0 = body.x
      const ms = Math.max(250, Math.abs(x1 - x0) * 2.4)
      await tween(ms, (t) => {
        body.x = x0 + (x1 - x0) * t
        body.y = y - Math.abs(Math.sin(t * Math.PI * (ms / 360))) * 8
      })
      body.y = y
    },
    async stumble() {
      if (isReduced()) return tween(200, (t) => (body.alpha = 0.5 + 0.5 * Math.abs(Math.cos(t * Math.PI))))
      const x0 = body.x
      await tween(420, (t) => {
        body.x = x0 + Math.sin(t * Math.PI * 6) * 10 * (1 - t)
        body.rotation = Math.sin(t * Math.PI * 3) * 0.12 * (1 - t)
      })
      body.rotation = 0
      body.x = x0
    },
    async celebrate() {
      if (isReduced()) return tween(300, (t) => (body.alpha = 0.6 + 0.4 * Math.abs(Math.cos(t * Math.PI * 2))))
      const y0 = body.y
      await tween(700, (t) => {
        body.y = y0 - Math.abs(Math.sin(t * Math.PI * 2)) * 60
      })
      body.y = y0
    },
    get x() {
      return body.x
    },
    destroy() {
      body.destroy({ children: true })
    },
  }
}
