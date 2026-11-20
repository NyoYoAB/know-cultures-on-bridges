// Sky details on top of the sky gradient: sun or moon with glow, clouds, stars.
// Everything is drawn once. Clouds drift only when motion is allowed and the tier allows it.

import { mix } from '../engine/color.js'
import { cloudMotion, skyFor } from './sky-presets.js'

const WIDTH = 3400
const X0 = -900

export function createSky(ctx) {
  const { PIXI, palette, world, animate, wake, isReduced, tier, layer } = ctx
  const host = layer('sky')
  if (!host) return null
  const look = skyFor(world.timeOfDay)
  const root = new PIXI.Container()
  root.label = 'sky-details'
  host.addChild(root)

  // Stars (night and blue hour). They twinkle in the animator below.
  const stars = []
  if (look.stars) {
    const g = new PIXI.Graphics()
    for (let i = 0; i < look.stars; i++) {
      const u = (i * 0.754877666) % 1
      const v = (i * 0.569840291) % 1
      const x = X0 + u * WIDTH
      const y = 20 + v * 330
      const r = 1 + ((i * 7) % 3) * 0.7
      g.circle(x, y, r).fill({ color: 0xffffff, alpha: 0.5 + ((i * 13) % 5) / 12 })
      stars.push({ phase: i * 1.7 })
    }
    g.alpha = 0.95
    root.addChild(g)
    root.starLayer = g
  }

  // Sun or moon, with glow rings for the time of day.
  const body = new PIXI.Graphics()
  const glow = mix(look.color, palette.skyBottom, 0.35)
  for (const [k, a] of [[3.2, 0.1], [2.1, 0.16], [1.45, 0.26]]) body.circle(look.x, look.y, look.radius * k * look.glow).fill({ color: glow, alpha: a })
  body.circle(look.x, look.y, look.radius).fill(mix(look.color, '#ffffff', 0.2))
  if (look.body === 'moon') {
    // Two soft craters keep the moon from looking like a flat disc.
    body.circle(look.x - look.radius * 0.3, look.y - look.radius * 0.15, look.radius * 0.18).fill({ color: 0x9aa7bd, alpha: 0.28 })
    body.circle(look.x + look.radius * 0.25, look.y + look.radius * 0.3, look.radius * 0.12).fill({ color: 0x9aa7bd, alpha: 0.24 })
  }
  root.addChild(body)

  // Clouds: clusters of ellipses.
  const clouds = []
  for (let i = 0; i < look.clouds; i++) {
    const c = new PIXI.Graphics()
    const w = 180 + ((i * 53) % 120)
    const col = mix(look.cloudColor, palette.skyBottom, 0.25)
    for (const [dx, dy, rx, ry] of [[0, 0, w * 0.5, 22], [-w * 0.25, -10, w * 0.28, 22], [w * 0.2, -14, w * 0.3, 26], [w * 0.02, -22, w * 0.22, 20]]) c.ellipse(dx, dy, rx, ry).fill({ color: col, alpha: look.cloudAlpha * 0.55 })
    c.x = X0 + ((i + 0.5) / look.clouds) * WIDTH * 0.8
    c.y = 90 + ((i * 97) % 200)
    c.alpha = 1
    root.addChild(c)
    clouds.push({ g: c, speed: 5 + (i % 3) * 3 })
  }

  let running = false
  let dead = false
  function tick(dt) {
    if (dead) return false
    const move = cloudMotion(tier(), isReduced())
    if (!move) {
      running = false
      return false
    }
    for (const c of clouds) {
      c.g.x += c.speed * (dt / 1000)
      if (c.g.x > X0 + WIDTH) c.g.x = X0 - 200
    }
    if (root.starLayer) root.starLayer.alpha = 0.8 + 0.15 * Math.sin(performance.now() / 900)
    return true
  }
  function start() {
    if (running || !cloudMotion(tier(), isReduced())) return
    running = true
    animate(tick)
    wake()
  }
  start()

  return {
    onTier: () => start(),
    onReducedMotion: () => start(),
    destroy() {
      dead = true
      running = false
      root.destroy({ children: true })
    },
  }
}
