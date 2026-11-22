// Signature moments (Pixi side). See signature-presets.js for the variants and the maths.
//   engine.playSignature() -> Promise that resolves when the moment is over.
// Each builder returns { update(tSeconds), destroy() }. The structure is the same for all five worlds.

import { hexToNumber } from '../engine/color.js'
import { makeParticleTextures } from './textures.js'
import { RAINBOW, burstPlan, countFor, lanternAt, lanternPlan, lightString, phase, pulse, rainbowSweep, signatureFor, sparkAt, variantFor } from './signature-presets.js'

const SCENE = { x: -900, w: 3400, h: 900 }

function sprite(PIXI, texture, { x = 0, y = 0, scale = 1, tint = 0xffffff, alpha = 1, add = false } = {}) {
  const s = new PIXI.Sprite(texture)
  s.anchor.set(0.5)
  s.position.set(x, y)
  s.scale.set(scale)
  s.tint = tint
  s.alpha = alpha
  if (add) s.blendMode = 'add'
  return s
}

function wash(PIXI, color, y = 0, h = SCENE.h) {
  const g = new PIXI.Graphics()
  g.rect(SCENE.x, y, SCENE.w, h).fill(hexToNumber(color))
  g.alpha = 0
  return g
}

/** A horizontal band that fades in and out vertically (no hard edge). */
function softBand(PIXI, color, y, h, peak = 1) {
  const n = hexToNumber(color)
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  const c = (a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`
  const g = new PIXI.Graphics()
  const grad = new PIXI.FillGradient({ type: 'linear', start: { x: 0, y: 0 }, end: { x: 0, y: 1 }, colorStops: [{ offset: 0, color: c(0) }, { offset: 0.5, color: c(peak) }, { offset: 1, color: c(0) }], textureSpace: 'local' })
  g.rect(SCENE.x, y, SCENE.w, h).fill(grad)
  g.alpha = 0
  return g
}

// ---------- w1: lanterns rise ----------
function lanterns({ PIXI, holder, textures, variant, tier }) {
  const full = variant === 'full'
  const plan = lanternPlan(full ? countFor(34, variant, tier) : 8)
  const items = plan.map((l, i) => {
    const warm = l.warm ? 0xd94f30 : 0xf5d06f
    const box = new PIXI.Container()
    const glow = sprite(PIXI, textures.glow, { scale: 1.8 * l.size, tint: 0xffc060, alpha: 0.5, add: true })
    const body = sprite(PIXI, textures.lantern, { scale: 0.8 * l.size, tint: warm })
    box.addChild(glow, body)
    box.alpha = 0
    if (!full) box.position.set(260 + (i % 4) * 330 + (i > 3 ? 120 : 0), 170 + Math.floor(i / 4) * 150 + (i % 2) * 50) // a still sky of lanterns
    holder.addChild(box)
    return { l, box }
  })
  return {
    update(t) {
      items.forEach(({ l, box }, idx) => {
        if (full) {
          const p = lanternAt(l, t)
          if (!p) return
          box.position.set(p.x, p.y)
          box.alpha = p.alpha
        } else {
          box.alpha = pulse(t, idx * 0.12, 1.4 + idx * 0.12, 3.4, 5)
        }
      })
    },
    destroy: () => items.forEach(({ box }) => box.destroy({ children: true })),
  }
}

// ---------- w2: rainbow ----------
function rainbow({ PIXI, layer, holder, variant }) {
  const host = layer('sky') ?? holder // behind the hills
  const g = new PIXI.Graphics()
  host.addChild(g)
  const full = variant === 'full'
  const warm = wash(PIXI, '#fff3c9')
  holder.addChild(warm)
  return {
    update(t, total) {
      const t01 = t / total
      const end = full ? rainbowSweep(t01) : 2 * Math.PI
      const alpha = full ? pulse(t01, 0.05, 0.3, 0.8, 1) : pulse(t01, 0, 0.3, 0.75, 1)
      g.clear()
      if (alpha <= 0.001) return
      RAINBOW.colours.forEach((c, i) => {
        const r = RAINBOW.outer - i * RAINBOW.band
        g.arc(RAINBOW.cx, RAINBOW.cy, r, Math.PI, end).stroke({ width: RAINBOW.band + 1, color: hexToNumber(c), alpha: 0.55 * alpha })
      })
      g.arc(RAINBOW.cx, RAINBOW.cy, RAINBOW.outer - 3 * RAINBOW.band, Math.PI, end).stroke({ width: RAINBOW.band * 8, color: 0xffffff, alpha: 0.07 * alpha })
      warm.alpha = 0.1 * alpha
    },
    destroy() {
      g.destroy()
      warm.destroy()
    },
  }
}

// ---------- w3: the falls catch the sunset ----------
function falls({ PIXI, layer, holder, textures, variant, tier }) {
  const full = variant === 'full'
  const far = layer('far') ?? holder
  const beams = new PIXI.Container()
  far.addChild(beams)
  const strips = []
  for (const x of [279, 1979, -1421]) {
    const g = new PIXI.Graphics()
    g.rect(x - 14, 414, 28, 154).fill(0xffd28a)
    g.blendMode = 'add'
    const halo = sprite(PIXI, textures.glow, { x, y: 568, scale: 3.2, tint: 0xffb060, alpha: 0, add: true })
    beams.addChild(g, halo)
    strips.push({ g, halo })
  }
  const warm = wash(PIXI, '#f08a3c')
  holder.addChild(warm)
  const nSpark = full ? countFor(36, variant, tier) : 0
  const sparks = Array.from({ length: nSpark }, (_, i) => {
    const s = sprite(PIXI, textures.mote, { scale: 0.5, tint: 0xffe6b0, alpha: 0, add: true })
    beams.addChild(s)
    return { s, x: [279, 1979][i % 2] + ((i * 37) % 60) - 30, phase: (i / nSpark) * 6 }
  })
  return {
    update(t, total) {
      const a = pulse(t, 0.4, 2.2, total - 2.4, total)
      for (const { g, halo } of strips) {
        g.alpha = 0.5 * a * (full ? 0.85 + 0.15 * Math.sin(t * 2.2) : 1)
        halo.alpha = 0.7 * a
      }
      warm.alpha = 0.14 * a
      for (const sp of sparks) {
        const age = (t + sp.phase) % 3
        sp.s.position.set(sp.x + Math.sin(age * 2 + sp.phase) * 16, 566 - age * 50)
        sp.s.alpha = a * (1 - age / 3) * 0.9
      }
    },
    destroy() {
      beams.destroy({ children: true })
      warm.destroy()
    },
  }
}

// ---------- w4: the fog clears ----------
function fogClears({ PIXI, holder, variant }) {
  const full = variant === 'full'
  const bands = new PIXI.Container()
  const specs = [[420, 0.5], [500, 0.6], [590, 0.5], [660, 0.45], [360, 0.35]]
  specs.forEach(([y, a], i) => {
    const g = new PIXI.Graphics()
    const w = 900 + i * 160
    for (const [k, al] of [[1, 0.35], [0.72, 0.5], [0.45, 0.6]]) g.ellipse(0, 0, w * k, (60 + i * 10) * k + 16).fill({ color: 0xdfe7ee, alpha: a * al })
    g.position.set(-300 + i * 520, y)
    bands.addChild(g)
  })
  const veil = softBand(PIXI, '#dfe7ee', 280, 460)
  const gold = softBand(PIXI, '#e8c36a', 360, 340)
  holder.addChild(veil, bands, gold)
  return {
    update(t, total) {
      const clear = full ? phase(t, 1.2, total - 1.5) : phase(t, 0.5, total - 1)
      // Start thick (the level just ended in fog), end clear.
      bands.alpha = 1 - clear
      veil.alpha = 0.55 * (1 - clear)
      gold.alpha = 0.22 * pulse(t, 1.5, total * 0.55, total * 0.8, total)
      if (full) bands.children.forEach((b, i) => (b.x += (i % 2 ? 1 : -1) * (6 + i * 3) * (1 / 60) * 8 * clear))
    },
    destroy() {
      bands.destroy({ children: true })
      veil.destroy()
      gold.destroy()
    },
  }
}

// ---------- w5: a festival of lights ----------
function festival({ PIXI, holder, textures, variant, tier }) {
  const full = variant === 'full'
  const colours = [0xf5d06f, 0xf2a33a, 0x2aa3a3]
  const bulbs = []
  const strings = [[90, 1510, 210, 46], [60, 1540, 300, 58], [130, 1470, 390, 40]]
  strings.forEach(([x0, x1, y, sag], si) => {
    const pts = lightString(x0, x1, y, sag, full ? 22 : 11)
    pts.forEach((p, i) => {
      const s = sprite(PIXI, textures.glow, { x: p.x, y: p.y, scale: 0.55, tint: colours[(i + si) % 3], alpha: 0, add: true })
      holder.addChild(s)
      bulbs.push({ s, onAt: p.onAt, i })
    })
  })
  const plan = full ? burstPlan(countFor(10, variant, tier)) : []
  const sparks = plan.map((b) => ({ b, sprites: Array.from({ length: b.sparks }, () => { const s = sprite(PIXI, textures.mote, { scale: 0.45, tint: hexToNumber(b.colour), alpha: 0, add: true }); holder.addChild(s); return s }) }))
  return {
    update(t, total) {
      const fade = 1 - phase(t, total - 1.6, total)
      for (const { s, onAt, i } of bulbs) {
        const on = full ? phase(t, 0.3 + onAt * 3.2, 0.7 + onAt * 3.2) : phase(t, 0.2, 1.8)
        s.alpha = on * fade * (full ? 0.82 + 0.18 * Math.sin(t * 2 + i) : 0.85)
      }
      for (const { b, sprites } of sparks) {
        sprites.forEach((s, k) => {
          const p = sparkAt(b, k, t - b.delay)
          if (!p) {
            s.alpha = 0
            return
          }
          s.position.set(p.x, p.y)
          s.alpha = p.alpha * fade
        })
      }
    },
    destroy() {
      bulbs.forEach(({ s }) => s.destroy())
      sparks.forEach(({ sprites }) => sprites.forEach((s) => s.destroy()))
    },
  }
}

const BUILDERS = { w1: lanterns, w2: rainbow, w3: falls, w4: fogClears, w5: festival }

export function createSignature(ctx) {
  const { PIXI, app, root, world, animate, wake, isReduced, tier } = ctx
  const worldId = world.id
  if (!BUILDERS[worldId]) return null
  const info = signatureFor(worldId)
  let current = null
  let dead = false
  let textures = null // made on the first play and kept until the world is destroyed

  function stop() {
    if (!current) return
    const c = current
    current = null
    c.moment.destroy()
    c.holder.destroy({ children: true })
    c.resolve()
  }

  return {
    info,
    get playing() {
      return current !== null
    },
    /** Play the moment. Resolves when it ends (or when stop() or a second play() cuts it). */
    play() {
      if (dead) return Promise.resolve()
      stop()
      const variant = variantFor(tier(), isReduced())
      const total = info.seconds[variant]
      const holder = new PIXI.Container()
      holder.label = `signature:${info.id}`
      root.addChild(holder)
      textures ??= makeParticleTextures(PIXI, app.renderer)
      const moment = BUILDERS[worldId]({ ...ctx, holder, textures, variant, tier: tier() })
      return new Promise((resolve) => {
        current = { moment, holder, resolve, total, t: 0, variant }
        const mine = current
        animate((dt) => {
          if (dead || current !== mine) return false
          mine.t += dt / 1000
          moment.update(Math.min(mine.t, total), total)
          if (mine.t >= total) {
            stop()
            return false
          }
          return true
        })
        wake()
      })
    },
    stop,
    onTier() {},
    onReducedMotion() {},
    destroy() {
      dead = true
      stop()
      for (const t of Object.values(textures ?? {})) t.destroy(true)
      textures = null
    },
  }
}
