// World effects factory for the scene engine: sky details, water and weather.
// Use it as options.effects of createSceneEngine (it is the default).

import { createSignature } from './signature.js'
import { createSky } from './sky.js'
import { createWater } from './water.js'
import { createWeather } from './weather.js'

export function createWorldEffects(ctx) {
  const parts = [createSky(ctx), createWater(ctx), ctx.world.weather ? createWeather(ctx, ctx.world.weather) : null, createSignature(ctx)].filter(Boolean)
  return {
    parts,
    /** The signature moment of this world (play(), stop()), or undefined. */
    signature: parts.find((p) => p.info),
    beforeRender: () => parts.forEach((p) => p.beforeRender?.()),
    onTier: (t) => parts.forEach((p) => p.onTier?.(t)),
    onReducedMotion: (r) => parts.forEach((p) => p.onReducedMotion?.(r)),
    destroy: () => parts.forEach((p) => p.destroy?.()),
  }
}
