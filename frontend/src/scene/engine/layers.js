// Procedural layers drawn with Pixi Graphics: sky, ridges, water, foreground.
// S-16 replaces sky and water with shaders; S-19 and S-20 replace ridges with art atlases.
// Layer names and speeds stay the same, so the engine does not change.

import { DESIGN } from './camera.js'
import { mix } from './color.js'
import { ridgeline } from './worlds.js'

// Layers are drawn wider than the design width: the camera pans and wide screens show more.
export const LAYER_X0 = -900
export const LAYER_WIDTH = 3400

function gradient(PIXI, top, bottom) {
  return new PIXI.FillGradient({
    type: 'linear',
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
    colorStops: [
      { offset: 0, color: top },
      { offset: 1, color: bottom },
    ],
    textureSpace: 'local',
  })
}

export function buildLayer(PIXI, def, palette, art = null) {
  const c = new PIXI.Container()
  c.label = `layer:${def.kind}`
  const g = new PIXI.Graphics()
  c.addChild(g)

  if (def.kind === 'sky') {
    g.rect(LAYER_X0, 0, LAYER_WIDTH, DESIGN.height).fill(gradient(PIXI, palette.skyTop, palette.skyBottom))
    // Sun, moon, clouds and stars are added by the effects module (S-16).
  } else if (def.kind === 'ridge' && art) {
    // Art tile (WebP): repeats across the layer. Its size on screen is the design size.
    const tile = new PIXI.TilingSprite({ texture: art.texture, width: LAYER_WIDTH, height: art.height })
    tile.position.set(LAYER_X0, art.y)
    c.addChild(tile)
  } else if (def.kind === 'ridge') {
    const pts = 56
    const ys = ridgeline(def.seed, pts, def.base, def.amp)
    const base = def.haze ? mix(palette[def.color], palette.skyBottom, def.haze) : mix(palette[def.color], '#000000', 0)
    const poly = []
    for (let i = 0; i < pts; i++) poly.push(LAYER_X0 + (i / (pts - 1)) * LAYER_WIDTH, ys[i] * DESIGN.height)
    poly.push(LAYER_X0 + LAYER_WIDTH, DESIGN.height + 40, LAYER_X0, DESIGN.height + 40)
    g.poly(poly).fill(base)
  } else if (def.kind === 'water') {
    const top = def.top * DESIGN.height
    const light = mix(palette.water, palette.skyBottom, 0.4)
    g.rect(LAYER_X0, top, LAYER_WIDTH, DESIGN.height - top + 40).fill(gradient(PIXI, light, palette.water))
    // Static shimmer streaks (S-16 makes the water move).
    const streak = mix(palette.water, '#ffffff', 0.45)
    for (let i = 0; i < 46; i++) {
      const u = (i * 0.618034) % 1
      const x = LAYER_X0 + u * LAYER_WIDTH
      const y = top + 14 + ((i * 37) % 100) / 100 * (DESIGN.height - top - 30)
      g.roundRect(x, y, 40 + ((i * 13) % 90), 4, 2).fill({ color: streak, alpha: 0.35 })
    }
  }
  // 'bridge' is an empty slot; the engine puts the bridge and the character in it.
  return c
}
