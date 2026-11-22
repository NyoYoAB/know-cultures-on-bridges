// The traveller: a layered vector character driven by the rig maths in rig.js.
// Contract (see engine.js): createCharacter(ctx) -> { place, walkTo, runTo, stumble, celebrate, destroy }.
// ctx may give surfaceY(x) (the walking line of the bridge: arches and slopes) and a world accent colour.

import { hexToNumber, mix } from '../engine/color.js'
import { BODY, DURATION, GAITS, createScarf, evalPose, stepScarf } from './rig.js'

const INK = 0x2b1b12
const SKIN = 0xf3d2a8
const HAIR = 0x3a2a22
const JACKET = 0x2c5f6b
const TROUSERS = 0x2e3a59
const SHOES = 0x3a2a22
const PACK = 0xb7743f
// Drawn at 110 px; shown 1.4 times larger so the character reads well next to the planks.
export const CHARACTER_SCALE = 1.4
const OUT = { width: 2.5, color: INK, join: 'round' }

function limb(PIXI, len, w, fill) {
  const g = new PIXI.Graphics()
  g.roundRect(-w / 2, -w / 2, w, len + w, w / 2).fill(fill).stroke(OUT)
  return g
}

function makeParts(PIXI, accent) {
  const root = new PIXI.Container()
  const part = (child) => {
    root.addChild(child)
    return child
  }
  const backArm = part(limb(PIXI, BODY.upperArm + 0, 8, mix('#2c5f6b', '#000000', 0.25)))
  const backFore = part(limb(PIXI, BODY.foreArm, 7, SKIN))
  const backThigh = part(limb(PIXI, BODY.thigh, 11, mix('#2e3a59', '#000000', 0.2)))
  const backShin = part(limb(PIXI, BODY.shin, 10, mix('#2e3a59', '#000000', 0.2)))
  const backFoot = part(new PIXI.Graphics())
  backFoot.roundRect(-5, -3, 17, 9, 4).fill(SHOES).stroke(OUT)

  const torso = part(new PIXI.Container())
  const pack = new PIXI.Graphics()
  pack.roundRect(-20, -BODY.torso + 4, 14, 26, 6).fill(PACK).stroke(OUT)
  pack.roundRect(-18, -BODY.torso + 14, 10, 6, 2).fill(mix('#b7743f', '#000000', 0.25))
  const body = new PIXI.Graphics()
  body.roundRect(-11, -BODY.torso - 2, 22, BODY.torso + 8, 9).fill(JACKET).stroke(OUT)
  body.rect(-11, -4, 22, 5).fill(mix('#2c5f6b', '#000000', 0.3))
  const knot = new PIXI.Graphics()
  knot.circle(0, -BODY.torso - 1, 6.5).fill(accent).stroke(OUT)
  torso.addChild(pack, body, knot)

  const frontThigh = part(limb(PIXI, BODY.thigh, 12, TROUSERS))
  const frontShin = part(limb(PIXI, BODY.shin, 10, TROUSERS))
  const frontFoot = part(new PIXI.Graphics())
  frontFoot.roundRect(-5, -3, 17, 9, 4).fill(SHOES).stroke(OUT)

  const head = part(new PIXI.Container())
  const face = new PIXI.Graphics()
  face.circle(0, 0, BODY.head).fill(SKIN).stroke(OUT)
  face.arc(0, 0, BODY.head, Math.PI * 1.02, Math.PI * 1.9).lineTo(8, -8).lineTo(-14, -4).closePath().fill(HAIR).stroke(OUT)
  face.circle(-13, -4, 5).fill(HAIR)
  face.ellipse(9, 6, 4, 2.4).fill({ color: 0xe8908a, alpha: 0.5 })
  const eye = new PIXI.Graphics()
  eye.ellipse(0, 0, 2.2, 3.4).fill(INK)
  eye.position.set(8, -1)
  const mouth = new PIXI.Graphics()
  mouth.arc(8, 6, 4, 0.15, Math.PI - 0.5).stroke({ width: 1.8, color: INK, cap: 'round' })
  head.addChild(face, eye, mouth)

  const frontArm = part(limb(PIXI, BODY.upperArm, 9, JACKET))
  const frontFore = part(limb(PIXI, BODY.foreArm, 8, SKIN))

  const seg = (g, a, b) => {
    g.position.set(a.x, a.y)
    g.rotation = Math.atan2(-(b.x - a.x), b.y - a.y)
  }
  return {
    root,
    apply(pose) {
      const lFront = pose.legs[0]
      const lBack = pose.legs[1]
      seg(backThigh, lBack.hip, lBack.knee)
      seg(backShin, lBack.knee, lBack.foot)
      backFoot.position.set(lBack.foot.x, lBack.foot.y)
      seg(frontThigh, lFront.hip, lFront.knee)
      seg(frontShin, lFront.knee, lFront.foot)
      frontFoot.position.set(lFront.foot.x, lFront.foot.y)
      torso.position.set(pose.hip.x, pose.hip.y)
      torso.rotation = pose.lean
      head.position.set(pose.head.x, pose.head.y)
      head.rotation = pose.lean + pose.headTilt
      eye.scale.y = pose.blink ? 0.12 : 1
      seg(backArm, pose.shoulder, pose.arms[1].elbow)
      seg(backFore, pose.arms[1].elbow, pose.arms[1].hand)
      seg(frontArm, pose.shoulder, pose.arms[0].elbow)
      seg(frontFore, pose.arms[0].elbow, pose.arms[0].hand)
    },
  }
}

export function createCharacter(ctx) {
  const { PIXI, container, palette, animate, wake, isReduced, tier } = ctx
  const accent = hexToNumber(palette.accent)
  const surfaceY = ctx.surfaceY ?? (() => 0)
  const startY = ctx.deckY ?? 560

  const scarfG = new PIXI.Graphics()
  const holder = new PIXI.Container()
  holder.label = 'character'
  container.addChild(scarfG, holder)
  const parts = makeParts(PIXI, accent)
  holder.addChild(parts.root)
  holder.position.set(350, startY)

  const scarf = createScarf(8, 9 * CHARACTER_SCALE)
  let scarfReady = false

  const st = { anim: 'idle', t: 0, dir: 1, speed: 0, x: 350, running: false, token: 0 }

  function groundY(x) {
    return surfaceY(x) || startY
  }

  function drawScarf() {
    const pose = st.pose
    if (!pose) return
    const neck = { x: holder.x + st.dir * (pose.neck.x - 4) * CHARACTER_SCALE, y: holder.y + (pose.neck.y + 4) * CHARACTER_SCALE }
    if (!scarfReady) {
      scarfReady = true
      scarf.pts.forEach((p, i) => {
        p.x = p.px = neck.x - st.dir * i * 9
        p.y = p.py = neck.y
      })
    }
    const sway = Math.sin(st.clock * 1.4) * 40 * CHARACTER_SCALE
    stepScarf(scarf, neck, Math.min(st.lastDt, 0.05), { x: -st.dir * st.speed * CHARACTER_SCALE * 9 + sway, y: st.anim === 'cheer' ? -420 : 0 })
    scarfG.clear()
    const pts = scarf.pts
    for (let i = pts.length - 1; i >= 1; i--) {
      const w = (11 - i * 0.9) * CHARACTER_SCALE
      scarfG.moveTo(pts[i - 1].x, pts[i - 1].y).lineTo(pts[i].x, pts[i].y).stroke({ width: w + 4, color: INK, cap: 'round', join: 'round' })
    }
    for (let i = pts.length - 1; i >= 1; i--) {
      const w = (11 - i * 0.9) * CHARACTER_SCALE
      scarfG.moveTo(pts[i - 1].x, pts[i - 1].y).lineTo(pts[i].x, pts[i].y).stroke({ width: w, color: i % 2 === 0 ? accent : mix(palette.accent, '#ffffff', 0.18), cap: 'round', join: 'round' })
    }
  }

  st.clock = 0
  st.lastDt = 0.016

  function render() {
    const gx = st.x
    const y = groundY(gx)
    const slope = Math.atan2(groundY(gx + 6) - groundY(gx - 6), 12)
    st.pose = evalPose(st.anim, st.t, { speed: st.speed || undefined })
    parts.apply(st.pose)
    holder.position.set(gx, y)
    holder.scale.set(st.dir * CHARACTER_SCALE, CHARACTER_SCALE)
    // The body stays mostly upright on a slope; only a third of the slope tilts it.
    parts.root.rotation = Math.max(-0.5, Math.min(0.5, slope)) * 0.33 * (st.dir === 1 ? 1 : -1)
    drawScarf()
  }

  let idleRunning = false
  let dead = false
  function idleTick(dt) {
    if (dead || st.anim !== 'idle' || isReduced() || !tier().ambientDrift) {
      idleRunning = false
      return false
    }
    st.t += dt / 1000
    st.clock += dt / 1000
    st.lastDt = dt / 1000
    render()
    return true
  }
  function startIdle() {
    if (idleRunning) return
    idleRunning = true
    animate(idleTick)
    wake()
  }

  function play(anim, seconds, { onTick, speed = 0 } = {}) {
    const token = ++st.token
    st.anim = anim
    st.t = 0
    st.speed = speed
    return new Promise((resolve) => {
      animate((dt) => {
        if (token !== st.token) {
          resolve()
          return false
        }
        const s = dt / 1000
        st.t += s
        st.clock += s
        st.lastDt = s
        const done = onTick ? onTick(s) : st.t >= seconds
        render()
        if (done) {
          st.anim = 'idle'
          st.t = 0
          st.speed = 0
          render()
          resolve()
          startIdle()
          return false
        }
        return true
      })
      wake()
    })
  }

  function fadeTo(x) {
    return new Promise((resolve) => {
      const token = ++st.token
      let t = 0
      let moved = false
      animate((dt) => {
        if (token !== st.token) {
          resolve()
          return false
        }
        t += dt / 160
        holder.alpha = Math.abs(1 - Math.min(2, t))
        if (t >= 1 && !moved) {
          moved = true
          st.x = x
          render()
        }
        if (t >= 2) {
          holder.alpha = 1
          resolve()
          return false
        }
        return true
      })
      wake()
    })
  }

  async function moveTo(point, gait) {
    const x1 = point.x
    if (isReduced()) return fadeTo(x1)
    const dx = x1 - st.x
    if (Math.abs(dx) < 1) return undefined
    st.dir = Math.sign(dx)
    const g = GAITS[gait]
    return play(gait, 0, {
      speed: g.speed,
      onTick: (s) => {
        st.x += st.dir * g.speed * CHARACTER_SCALE * s
        if ((x1 - st.x) * st.dir <= 0) {
          st.x = x1
          return true
        }
        return false
      },
    })
  }

  render()
  if (!isReduced() && tier().ambientDrift) startIdle()

  return {
    place(point) {
      st.token++
      st.x = point.x
      st.anim = 'idle'
      render()
      wake()
      if (!isReduced() && tier().ambientDrift) startIdle()
    },
    walkTo: (point) => moveTo(point, 'walk'),
    runTo: (point) => moveTo(point, 'run'),
    stumble() {
      if (isReduced()) return pulse()
      return play('stumble', DURATION.stumble)
    },
    celebrate() {
      if (isReduced()) return pulse()
      return play('cheer', DURATION.cheer)
    },
    onTier() {
      if (!isReduced() && tier().ambientDrift) startIdle()
    },
    onReducedMotion() {
      render()
      if (!isReduced() && tier().ambientDrift) startIdle()
      wake()
    },
    get x() {
      return st.x
    },
    get anim() {
      return st.anim
    },
    destroy() {
      dead = true
      st.token++
      idleRunning = false
      scarfG.destroy()
      holder.destroy({ children: true })
    },
  }

  function pulse() {
    // Reduced motion: no movement, a short fade pulse so the player still sees the event.
    return new Promise((resolve) => {
      const token = ++st.token
      let t = 0
      animate((dt) => {
        if (token !== st.token) {
          resolve()
          return false
        }
        t += dt / 300
        holder.alpha = 0.55 + 0.45 * Math.abs(Math.cos(Math.min(1, t) * Math.PI))
        if (t >= 1) {
          holder.alpha = 1
          resolve()
          return false
        }
        return true
      })
      wake()
    })
  }
}
