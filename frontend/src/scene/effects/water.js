// Living water: ripple streaks in two depth strips, and a displaced reflection of the bridge.
//   high:    reflection at half resolution, displacement scrolls, ripples move
//   medium:  reflection at quarter resolution, ripples move
//   low:     still water (the gradient layer only), no reflection
//   reduced motion: ripples and displacement stand still, the reflection is a still image that follows the bridge
// The reflection is a render texture of the bridge slot, flipped at the water line.

import { LAYER_WIDTH, LAYER_X0 } from '../engine/layers.js'
import { DESIGN } from '../engine/camera.js'
import { makeDisplacementTexture, makeRippleTexture } from './textures.js'

export const WATERLINE = 600 // design px, where the supports meet the water
const REFLECT_X0 = 220
const REFLECT_W = 1180
const REFLECT_H = 300

/** Resolution of the reflection texture per tier (0 = none). */
export function reflectionScale(tier) {
  if (!tier.animatedWater) return 0
  return tier.waterScale >= 1 ? 0.5 : 0.25
}

export function createWater(ctx) {
  const { PIXI, app, root, animate, wake, isReduced, tier, layer } = ctx
  const waterLayer = layer('water')
  const bridgeSlot = layer('bridge')
  if (!waterLayer || !bridgeSlot) return null

  const top = 0.66 * DESIGN.height
  const stripH = DESIGN.height - top + 40

  // Ripples: a far strip (small, slow) and a near strip (large, faster) give depth.
  const rippleTex = makeRippleTexture(PIXI)
  const makeStrip = (y, h, scale, alpha) => {
    const s = new PIXI.TilingSprite({ texture: rippleTex, width: LAYER_WIDTH, height: h })
    s.tileScale.set(scale, scale * 0.7)
    s.position.set(LAYER_X0, y)
    s.alpha = alpha
    waterLayer.addChild(s)
    return s
  }
  const far = makeStrip(top, stripH * 0.38, 0.45, 0.32)
  const near = makeStrip(top + stripH * 0.38, stripH * 0.62, 1, 0.26)

  // Reflection (not created on the low tier).
  const reflection = new PIXI.Container()
  reflection.label = 'reflection'
  const dispTex = makeDisplacementTexture(PIXI)
  const dispSprite = new PIXI.Sprite(dispTex)
  dispSprite.renderable = false
  dispSprite.width = 512
  dispSprite.height = 512
  const filter = new PIXI.DisplacementFilter({ sprite: dispSprite, scale: 14 })
  reflection.addChild(dispSprite)
  root.addChildAt(reflection, root.getChildIndex(bridgeSlot))
  const mirror = new PIXI.Sprite()
  mirror.position.set(REFLECT_X0, WATERLINE + REFLECT_H)
  mirror.alpha = 0.42
  mirror.tint = 0xcfe3ea
  reflection.addChild(mirror)

  let rt = null
  let rtScale = 0
  function ensureTexture() {
    const s = reflectionScale(tier())
    if (s === rtScale) return
    rtScale = s
    rt?.destroy(true)
    rt = null
    if (!s) {
      reflection.visible = false
      return
    }
    reflection.visible = true
    rt = PIXI.RenderTexture.create({ width: Math.round(REFLECT_W * s), height: Math.round(REFLECT_H * s), resolution: 1 })
    mirror.texture = rt
    mirror.scale.set(1 / s, -1 / s)
    mirror.filters = [filter]
    mirror.filterArea = new PIXI.Rectangle(REFLECT_X0, WATERLINE, REFLECT_W, REFLECT_H)
  }

  let dispX = 0
  let ripT = 0
  let motion = false
  function moving() {
    return !isReduced() && tier().animatedWater
  }
  let dead = false
  function tick(dt) {
    if (dead) return false
    if (!moving()) {
      motion = false
      return false
    }
    ripT += dt
    far.tilePosition.x -= dt * 0.006
    near.tilePosition.x += dt * 0.012
    near.tilePosition.y = Math.sin(ripT / 1700) * 3
    dispX += dt * 0.02
    dispSprite.x = dispX % 512
    dispSprite.y = Math.sin(ripT / 2300) * 20
    return true
  }
  function start() {
    ensureTexture()
    far.visible = near.visible = tier().animatedWater
    if (motion || !moving()) return
    motion = true
    animate(tick)
    wake()
  }
  start()

  // Called by the engine before each render: draw the bridge slot into the reflection texture.
  function beforeRender() {
    if (dead || !rt || !reflection.visible) return
    reflection.x = bridgeSlot.x
    const m = new PIXI.Matrix().translate(-REFLECT_X0, -(WATERLINE - REFLECT_H)).scale(rtScale, rtScale)
    app.renderer.render({ container: bridgeSlot, target: rt, clear: true, transform: m })
  }

  return {
    beforeRender,
    onTier: () => start(),
    onReducedMotion: () => start(),
    destroy() {
      dead = true
      motion = false
      rt?.destroy(true)
      reflection.destroy({ children: true })
      far.destroy()
      near.destroy()
    },
  }
}
