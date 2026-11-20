// World effects factory for the scene engine: sky details, water and weather.
// Use it as options.effects of createSceneEngine (it is the default).

import { createSky } from './sky.js'
import { createWater } from './water.js'
import { createWeather } from './weather.js'

export function createWorldEffects(ctx) {
  const parts = [createSky(ctx), createWater(ctx), ctx.world.weather ? createWeather(ctx, ctx.world.weather) : null].filter(Boolean)
  return {
    parts,
    beforeRender: () => parts.forEach((p) => p.beforeRender?.()),
    onTier: (t) => parts.forEach((p) => p.onTier?.(t)),
    onReducedMotion: (r) => parts.forEach((p) => p.onReducedMotion?.(r)),
    destroy: () => parts.forEach((p) => p.destroy?.()),
  }
}
