// Weather: GPU particle containers (one per emitter) plus soft overlays (mist, haze, light shafts).
// Counts follow the quality tier. The low tier and reduced motion show no particles.

import { hexToNumber } from '../engine/color.js'
import { AREA, WEATHER_PRESETS, createParticles, particleAlpha, particleCount, stepParticles } from './weather-presets.js'
import { makeParticleTextures } from './textures.js'

export function createWeather(ctx, weatherId) {
  const { PIXI, app, root, animate, wake, isReduced, tier } = ctx
  const preset = WEATHER_PRESETS[weatherId]
  if (!preset) throw new Error(`Unknown weather preset: ${weatherId}`)

  const holder = new PIXI.Container()
  holder.label = `weather:${preset.id}`
  root.addChild(holder)
  const textures = makeParticleTextures(PIXI, app.renderer)

  // Overlays are soft and still or slowly moving. They stay in reduced motion, because they do not move fast.
  const overlays = new PIXI.Container()
  holder.addChild(overlays)
  const drifting = []
  for (const o of preset.overlays) {
    if (o.kind === 'mist') {
      for (let i = 0; i < o.bands; i++) {
        const g = new PIXI.Graphics()
        const w = 700 + i * 120
        for (const [k, a] of [[1, 0.35], [0.72, 0.5], [0.45, 0.6]]) g.ellipse(0, 0, w * k, 46 * k + 14).fill({ color: hexToNumber(o.color), alpha: o.alpha * a })
        g.position.set(-200 + i * 620, 560 + (i % 2) * 90 - i * 18)
        overlays.addChild(g)
        drifting.push({ g, speed: 4 + i * 2 })
      }
    } else if (o.kind === 'haze') {
      const g = new PIXI.Graphics()
      g.rect(-900, 380, 3400, 520).fill({ color: hexToNumber(o.color), alpha: o.alpha })
      overlays.addChild(g)
    } else if (o.kind === 'shafts') {
      const g = new PIXI.Graphics()
      for (let i = 0; i < o.count; i++) {
        const x = 700 + i * 180
        g.poly([x, 0, x + 70, 0, x + 70 - 260, 700, x - 260 - 40, 700]).fill({ color: hexToNumber(o.color), alpha: o.alpha * (0.5 + (i % 2) * 0.5) })
      }
      overlays.addChild(g)
    }
  }

  // Particles
  const emitters = []
  function build() {
    for (const e of emitters) e.container.destroy({ children: true })
    emitters.length = 0
    if (isReduced()) return
    preset.emitters.forEach((em, idx) => {
      const n = particleCount(em, tier())
      if (n <= 0) return
      const container = new PIXI.ParticleContainer({
        texture: textures[em.kind],
        dynamicProperties: { position: true, rotation: true, color: true },
      })
      container.label = `particles:${em.kind}`
      const state = createParticles(em, n, 1000 + idx * 17)
      const parts = []
      const tints = em.tints.map(hexToNumber)
      for (let i = 0; i < n; i++) {
        const p = new PIXI.Particle({ texture: textures[em.kind], x: state.x[i], y: state.y[i], anchorX: 0.5, anchorY: 0.5, scaleX: state.size[i], scaleY: state.size[i] * (em.stretch ? 1 : 1), tint: tints[state.tint[i]], alpha: state.alpha[i] })
        if (em.kind === 'drop') p.rotation = Math.atan2(-em.vx[0], em.vy[0]) * -1
        container.addParticle(p)
        parts.push(p)
      }
      holder.addChild(container)
      emitters.push({ em, container, state, parts })
    })
  }

  let running = false
  let dead = false
  function tick(dt) {
    if (dead) return false
    const active = emitters.length > 0
    for (const d of drifting) {
      if (!isReduced() && tier().ambientDrift) {
        d.g.x += d.speed * (dt / 1000)
        if (d.g.x > 2100) d.g.x = -700
      }
    }
    for (const e of emitters) {
      stepParticles(e.state, e.em, dt)
      const { state: s, parts } = e
      for (let i = 0; i < s.n; i++) {
        const p = parts[i]
        p.x = s.x[i]
        p.y = s.y[i]
        if (e.em.spin) p.rotation = s.rot[i]
        if (e.em.blinkHz) p.alpha = particleAlpha(s, e.em, i)
      }
    }
    const overlayMoves = drifting.length > 0 && !isReduced() && tier().ambientDrift
    if (!active && !overlayMoves) {
      running = false
      return false
    }
    return true
  }
  function start() {
    build()
    if (!running && (emitters.length || (drifting.length && !isReduced() && tier().ambientDrift))) {
      running = true
      animate(tick)
      wake()
    }
    wake()
  }
  start()

  return {
    onTier: () => start(),
    onReducedMotion: () => start(),
    get particleTotal() {
      return emitters.reduce((s, e) => s + e.state.n, 0)
    },
    destroy() {
      dead = true
      running = false
      holder.destroy({ children: true })
      for (const t of Object.values(textures)) t.destroy(true)
    },
  }
}

export { AREA }
