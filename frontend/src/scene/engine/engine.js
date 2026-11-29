// The scene engine (ADR-0002). One imperative module: React never touches Pixi objects.
//
//   const engine = await createSceneEngine(containerElement, options)
//   engine.loadWorld('w1')              // Promise: resolves when the cross-fade ends
//   engine.showBridge({ type, slots })  // Promise: resolves with anchor rectangles in CSS px
//   engine.walkTo(anchorId)             // Promise: resolves on arrival
//   engine.playSignature() / engine.stopSignature()   // the end-of-world moment (lanterns, rainbow, ...)
//   engine.openBridge() / engine.closeBridge()   // drawbridge only
//   engine.lightPlank(blankId) / engine.resetPlanks()
//   engine.runTo(anchorId)              // the crossing run at the end of a level
//   engine.stumble() / engine.celebrate()
//   engine.setQuality('auto' | 'high' | 'medium' | 'low')
//   engine.setReducedMotion(boolean)
//   const off = engine.onAnchors((anchors) => ...)   // CSS px inside the container; call off() to stop
//   engine.focus(anchorIds)   // keep the sentence and these anchors in view
//   engine.panTo(x01), engine.setPaused(boolean), engine.destroy()
//
// Module contract for S-16 to S-18 (options.bridge, options.character, options.effects):
//   ctx = { PIXI, container, palette, animate(fn), wake(), isReduced(), tier() }
//   animate(fn): fn(dtMs) returns true while it still moves. Call wake() after a change to request a frame.
//   bridge(ctx)    -> { show(spec) -> designRects[], hide(), surfaceY?(x), lightPlank?(id), resetPlanks?(), destroy() }
//                     spec = { type: one of BRIDGE_TYPES (scene/bridges/geometry.js), slots: [{ id, kind: 'sentence' | 'blank', weight }] }
//   character(ctx) -> { walkTo({x}) Promise, runTo({x}) Promise, stumble() Promise, celebrate() Promise, place({x}), destroy() }
//                     ctx.surfaceY(x) is the walking line of the bridge (set by the bridge module; arches and slopes)
//   bridge may offer surfaceY(x) -> y in design px
//   effects(ctx)   -> { destroy(), beforeRender?(), onTier?(tier), onReducedMotion?(bool) }  (water, sky, weather)
//                     effect ctx also has { app, root, world, layer(kind) }; the default is scene/effects (S-16)

import { SPAN, createCamera, easeInOutCubic, fitScene, focusCamera, parallaxOffset } from './camera.js'
import { createEmitter } from './emitter.js'
import { createLoop } from './loop.js'
import { TIERS, createFrameProbe, resolutionFor } from './quality.js'
import { DECK, toScreen } from './bridgeSlots.js'
import { artNameFor, artScale, loadWorldArt, unloadWorldArt } from './art.js'
import { buildLayer } from './layers.js'
import { createBridge } from '../bridges/bridge.js'
import { createCharacter } from '../character/character.js'
import { PLACEHOLDER_WORLDS } from './worlds.js'
import { createWorldEffects } from '../effects/index.js'

const FADE_MS = 450
const AMBIENT_DRIFT = 0.012 // camera units, only for layers slower than the world

/**
 * @param {HTMLElement} container  element that sizes the canvas (the canvas fills it)
 * @param {object} [options]
 */
export async function createSceneEngine(container, options = {}) {
  const {
    worlds = PLACEHOLDER_WORLDS,
    quality = 'auto',
    reducedMotion = false,
    bridge: bridgeFactory = createBridge,
    character: characterFactory = createCharacter,
    effects: effectsFactory = createWorldEffects,
    env = {},
  } = options

  const raf = env.raf ?? ((cb) => requestAnimationFrame(cb))
  const caf = env.caf ?? ((id) => cancelAnimationFrame(id))
  const isHidden = env.isHidden ?? (() => typeof document !== 'undefined' && document.hidden)
  const dpr = env.devicePixelRatio ?? (typeof window !== 'undefined' ? window.devicePixelRatio : 1)

  // Pixi is a separate chunk: it is not part of the first JS budget.
  // The production CSP has no unsafe-eval. This shim must load before Pixi compiles any shader.
  await import('pixi.js/unsafe-eval')
  const PIXI = await import('pixi.js')

  const state = {
    tierName: quality === 'auto' ? 'medium' : quality,
    auto: quality === 'auto',
    reduced: !!reducedMotion,
    paused: false,
    destroyed: false,
    worldId: null,
    anchorsDirty: false,
    lastAnchorsKey: '',
    ambient: 0,
  }

  const app = new PIXI.Application()
  const size = () => ({ w: Math.max(1, container.clientWidth), h: Math.max(1, container.clientHeight) })
  await app.init({
    ...size(),
    backgroundAlpha: 0,
    antialias: TIERS[state.tierName].antialias,
    resolution: resolutionFor(state.tierName, dpr),
    autoDensity: true,
    autoStart: false,
    sharedTicker: false,
    preference: 'webgl',
  })
  app.ticker.stop()

  // The canvas is decorative. Everything needed to play is in the DOM layer.
  const canvas = app.canvas
  canvas.setAttribute('aria-hidden', 'true')
  canvas.setAttribute('role', 'presentation')
  canvas.tabIndex = -1
  canvas.dataset.testid = 'scene-canvas'
  canvas.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none;touch-action:none'
  container.appendChild(canvas)

  const stage = new PIXI.Container()
  app.stage.addChild(stage)

  const camera = createCamera({ reducedMotion: state.reduced })
  const anchorsEmitter = createEmitter()
  const qualityEmitter = createEmitter()
  const animators = new Set()
  const pending = new Set()
  let fit = fitScene(size().w, size().h)
  let current = null // { root, layers: [{def, container}], palette, bridge, character, effects, bridgeLayer }
  let anchorRects = [] // design px
  let probe = state.auto ? createFrameProbe() : null

  const animate = (fn) => {
    animators.add(fn)
    loop.wake()
  }

  function tween(ms, update, ease = easeInOutCubic) {
    return new Promise((resolve) => {
      pending.add(resolve)
      let t = 0
      animate((dt) => {
        t = Math.min(1, t + dt / Math.max(1, ms))
        update(ease(t))
        if (t >= 1) {
          pending.delete(resolve)
          resolve()
          return false
        }
        return true
      })
    })
  }

  function applyFit() {
    fit = fitScene(size().w, size().h)
    stage.scale.set(fit.scale)
    stage.position.set(fit.x, fit.y)
  }

  function applyCamera() {
    if (!current) return
    const drift = state.reduced || !TIERS[state.tierName].ambientDrift ? 0 : Math.sin(state.ambient / 3200) * AMBIENT_DRIFT
    for (const l of current.layers) {
      const cam = l.def.speed >= 1 ? camera.x : camera.x + drift
      l.container.x = parallaxOffset(cam, l.def.speed, SPAN)
    }
  }

  function anchorsOnScreen() {
    const camPx = camera.x * SPAN
    return anchorRects.map((r) => toScreen(r, fit, camPx))
  }

  function flushAnchors() {
    state.anchorsDirty = false
    const list = anchorsOnScreen().map((a) => ({ ...a, x: round(a.x), y: round(a.y), width: round(a.width), height: round(a.height) }))
    const key = JSON.stringify(list)
    if (key === state.lastAnchorsKey) return
    state.lastAnchorsKey = key
    anchorsEmitter.emit(list)
  }

  function step(dt) {
    if (state.destroyed || state.paused) return { draw: false, again: false }
    let draw = animators.size > 0 // an animator that ends in this frame still changed the picture
    let again = false
    for (const fn of [...animators]) {
      let keep = false
      try {
        keep = fn(dt)
      } catch (err) {
        // One broken animator must not stop the scene.
        console.error('Scene animator failed and was removed', err)
      }
      if (keep) again = true
      else animators.delete(fn)
    }
    if (camera.update(dt)) {
      draw = true
      state.anchorsDirty = true
    }
    if (camera.moving) again = true
    if (probe) {
      const picked = probe.add(dt)
      if (picked) {
        probe = null
        setTier(picked, true)
      } else {
        again = true
      }
    }
    if (!state.reduced && TIERS[state.tierName].ambientDrift && current) {
      state.ambient += dt
      draw = true
      again = true
    }
    return { draw, again }
  }

  function render() {
    applyCamera()
    if (state.anchorsDirty) flushAnchors()
    current?.effects?.beforeRender?.()
    app.render()
  }

  const loop = createLoop({ raf, caf, step, render, isHidden })

  function setTier(name, fromProbe = false) {
    state.tierName = name
    const tier = TIERS[name]
    app.renderer.resolution = resolutionFor(name, dpr)
    app.renderer.resize(size().w, size().h)
    current?.effects?.onTier?.(tier)
    qualityEmitter.emit({ tier: name, auto: state.auto, fromProbe })
    loop.wake()
  }

  function makeCtx(container2, palette) {
    return { PIXI, container: container2, palette, animate, wake: () => loop.wake(), isReduced: () => state.reduced, tier: () => TIERS[state.tierName], surfaceY: (x) => current?.bridge?.surfaceY?.(x), deckY: DECK.y }
  }

  function destroyWorld(w) {
    w.effects?.destroy?.()
    w.character?.destroy?.()
    w.bridge?.destroy?.()
    w.root.destroy({ children: true })
    unloadWorldArt(PIXI, w.art)
  }

  /** Move the camera so the sentence anchors and the listed anchors are all in view (the sentence wins when they do not fit). */
  function frame(ids, ms) {
    const wanted = anchorRects.filter((a) => a.kind === 'sentence' || ids.includes(a.id))
    if (!wanted.length) return
    const target = focusCamera({ anchors: wanted, fit, viewW: size().w, margin: 16, current01: camera.x })
    camera.panTo(target, ms)
    state.anchorsDirty = true
    loop.wake()
  }

  const api = {
    /** Load a world by ID (or a descriptor). Cross-fades from the old world. */
    async loadWorld(idOrDescriptor) {
      const def = typeof idOrDescriptor === 'string' ? worlds[idOrDescriptor] : idOrDescriptor
      if (!def) throw new Error(`Unknown world: ${String(idOrDescriptor)}`)
      const root = new PIXI.Container()
      root.label = `world:${def.id}`
      root.alpha = 0
      const art = await loadWorldArt(PIXI, def.id, artScale(dpr, TIERS[state.tierName]))
      const layers = def.layers.map((l) => ({ def: l, container: buildLayer(PIXI, l, def.palette, art?.[artNameFor(l)] ?? null) }))
      for (const l of layers) root.addChild(l.container)
      stage.addChild(root)

      const slot = layers.find((l) => l.def.kind === 'bridge')?.container ?? root
      const ctx = makeCtx(slot, def.palette)
      const next = { def, art, root, layers, palette: def.palette, bridge: bridgeFactory(ctx), character: characterFactory(ctx), effects: effectsFactory?.({ ...makeCtx(root, def.palette), world: def, app, root, layer: (kind) => layers.find((l) => l.def.kind === kind)?.container ?? null }) ?? null }
      const old = current
      current = next
      state.worldId = def.id
      anchorRects = []
      camera.panTo(0, 0)
      state.anchorsDirty = true
      applyCamera()
      loop.wake()
      await tween(FADE_MS, (t) => {
        next.root.alpha = t
        if (old) old.root.alpha = 1 - t
      })
      if (old && !state.destroyed) destroyWorld(old)
    },

    /** Show a bridge. spec = { type, slots: [{ id, kind, weight }] }. Resolves with anchors in CSS px. */
    async showBridge(spec) {
      if (!current) throw new Error('Call loadWorld before showBridge')
      anchorRects = current.bridge.show(spec)
      frame([], 0) // the sentence must be in view from the start
      const layer = current.layers.find((l) => l.def.kind === 'bridge').container
      layer.alpha = 0
      state.anchorsDirty = true
      current.character.place?.({ x: anchorRects[0]?.x ?? 350 })
      await tween(state.reduced ? 200 : 450, (t) => (layer.alpha = t))
      flushAnchors()
      return anchorsOnScreen()
    },

    async walkTo(anchorId) {
      const r = anchorRects.find((a) => a.id === anchorId)
      if (!r || !current) throw new Error(`Unknown anchor: ${anchorId}`)
      frame([anchorId], 700)
      await current.character.walkTo({ x: r.x + r.width / 2 })
    },

    /** Run (faster than walkTo) to an anchor: the crossing at the end of a level. */
    async runTo(anchorId) {
      const r = anchorRects.find((a) => a.id === anchorId)
      if (!r || !current) throw new Error(`Unknown anchor: ${anchorId}`)
      frame([anchorId], 900)
      await current.character.runTo({ x: r.x + r.width / 2 })
    },

    /** Light the plank of a filled blank (glow, bounce, check mark). Resolves when the effect ends. */
    lightPlank: (blankId) => current?.bridge.lightPlank?.(blankId) ?? Promise.resolve(),
    /** Open or close the bridge if it moves (the drawbridge). Resolves when done. Other bridges ignore it. */
    openBridge: () => current?.bridge.open?.() ?? Promise.resolve(),
    closeBridge: () => current?.bridge.close?.() ?? Promise.resolve(),
    /** Empty all planks again (replay). */
    resetPlanks: () => current?.bridge.resetPlanks?.(),

    /** Play the signature moment of the current world (end of level 10). Resolves when it ends. */
    playSignature: () => current?.effects?.signature?.play() ?? Promise.resolve(),
    stopSignature: () => current?.effects?.signature?.stop(),

    stumble: () => current?.character.stumble() ?? Promise.resolve(),
    celebrate: () => current?.character.celebrate() ?? Promise.resolve(),

    /** Choose a tier, or 'auto' to run the 2-second probe again. */
    setQuality(q) {
      if (q === 'auto') {
        state.auto = true
        probe = createFrameProbe()
        loop.wake()
        return
      }
      if (!TIERS[q]) throw new Error(`Unknown quality: ${q}`)
      state.auto = false
      probe = null
      setTier(q)
    },

    setReducedMotion(value) {
      state.reduced = !!value
      camera.setReducedMotion(state.reduced)
      current?.effects?.onReducedMotion?.(state.reduced)
      state.anchorsDirty = true
      loop.wake()
    },

    /** Subscribe to anchor rectangles (CSS px inside the container). Returns an unsubscribe function. */
    onAnchors(cb) {
      const off = anchorsEmitter.on(cb)
      if (anchorRects.length) cb(anchorsOnScreen())
      return off
    },

    onQuality: (cb) => qualityEmitter.on(cb),

    /**
     * Frame anchors: pan the camera so the sentence and the listed anchor IDs are all inside the view.
     * Call it after showBridge and when the player selects a blank. Reduced motion snaps.
     */
    focus(anchorIds = [], ms = 700) {
      frame(anchorIds, ms)
    },

    /** Camera position 0..1. Reduced motion snaps. */
    panTo(x01, ms) {
      camera.panTo(x01, ms)
      state.anchorsDirty = true
      loop.wake()
    },

    /** Stop drawing while the canvas is covered (full-screen dialog, result screen). */
    setPaused(value) {
      state.paused = !!value
      if (!state.paused) loop.wake()
    },

    get tier() {
      return state.tierName
    },
    get isRendering() {
      return loop.running
    },

    destroy() {
      if (state.destroyed) return
      state.destroyed = true
      loop.stop()
      ro?.disconnect()
      document.removeEventListener?.('visibilitychange', onVisibility)
      for (const r of pending) r()
      pending.clear()
      animators.clear()
      if (current) destroyWorld(current)
      current = null
      app.destroy({ removeView: true }, { children: true })
    },
  }

  function onResize() {
    if (state.destroyed) return
    const { w, h } = size()
    app.renderer.resize(w, h)
    applyFit()
    state.anchorsDirty = true
    loop.wake()
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null
  ro?.observe(container)

  // Visible again: draw a frame and restart the probe clock.
  function onVisibility() {
    if (!isHidden()) loop.wake()
  }
  document.addEventListener?.('visibilitychange', onVisibility)

  applyFit()
  return api
}

const round = (n) => Math.round(n * 10) / 10
