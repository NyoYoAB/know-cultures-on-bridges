// Procedural textures for effects. Drawn once per scene engine, with Pixi Graphics or a 2D canvas.
// No image files: nothing to license (see docs/assets-register.md).

/** Soft round blob: stacked discs with falling alpha. */
function softDisc(PIXI, renderer, radius, steps = 7) {
  const g = new PIXI.Graphics()
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1)
    g.circle(0, 0, radius * (1 - t * 0.85)).fill({ color: 0xffffff, alpha: 0.14 + t * 0.22 })
  }
  const tex = renderer.generateTexture({ target: g, resolution: 1, antialias: true })
  g.destroy()
  return tex
}

export function makeParticleTextures(PIXI, renderer) {
  const out = {}

  const petal = new PIXI.Graphics()
  petal.moveTo(0, -12).bezierCurveTo(12, -8, 10, 8, 0, 14).bezierCurveTo(-10, 8, -12, -8, 0, -12).fill(0xffffff)
  out.petal = renderer.generateTexture({ target: petal, resolution: 1, antialias: true })
  petal.destroy()

  const drop = new PIXI.Graphics()
  drop.roundRect(0, 0, 3, 34, 1.5).fill(0xffffff)
  out.drop = renderer.generateTexture({ target: drop, resolution: 1, antialias: true })
  drop.destroy()

  // Paper lantern: a rounded body with a bright core and dark caps.
  const lan = new PIXI.Graphics()
  lan.roundRect(-15, -20, 30, 40, 11).fill(0xffffff).stroke({ width: 2, color: 0x8a5a2a, alpha: 0.5 })
  lan.rect(-9, -24, 18, 5).fill(0x6b4423)
  lan.rect(-9, 19, 18, 5).fill(0x6b4423)
  lan.ellipse(0, 0, 6, 11).fill({ color: 0xfff1b0, alpha: 0.85 })
  out.lantern = renderer.generateTexture({ target: lan, resolution: 1, antialias: true })
  lan.destroy()

  out.mote = softDisc(PIXI, renderer, 9, 5)
  out.flake = softDisc(PIXI, renderer, 8, 4)
  out.glow = softDisc(PIXI, renderer, 22, 9)
  return out
}

/** Tileable soft ripple streaks (white on transparent). */
export function makeRippleTexture(PIXI, { w = 256, h = 128, seed = 3 } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  let a = seed
  const rnd = () => ((a = (a * 16807) % 2147483647) / 2147483647)
  c.lineCap = 'round'
  for (let i = 0; i < 22; i++) {
    const x = rnd() * w
    const y = rnd() * h
    const len = 30 + rnd() * 70
    c.strokeStyle = `rgba(255,255,255,${0.35 + rnd() * 0.45})`
    c.lineWidth = 1.5 + rnd() * 2.5
    // Draw at both edges so the tile joins without a seam.
    for (const dx of [-w, 0, w]) {
      c.beginPath()
      c.moveTo(x + dx - len / 2, y)
      c.quadraticCurveTo(x + dx, y - 4 - rnd() * 3, x + dx + len / 2, y)
      c.stroke()
    }
  }
  const tex = PIXI.Texture.from(canvas)
  tex.source.addressMode = 'repeat'
  return tex
}

/** Tileable smooth noise for the displacement map (red and green channels). */
export function makeDisplacementTexture(PIXI, size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const c = canvas.getContext('2d')
  const img = c.createImageData(size, size)
  const TAU = Math.PI * 2
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * TAU
      const v = (y / size) * TAU
      // Sums of sines with whole-number frequencies tile perfectly.
      const r = 0.5 + 0.25 * Math.sin(u * 2 + v) + 0.25 * Math.sin(u * 3 - v * 2 + 1.3)
      const g = 0.5 + 0.25 * Math.sin(v * 2 - u) + 0.25 * Math.sin(v * 3 + u * 2 + 0.7)
      const i = (y * size + x) * 4
      img.data[i] = r * 255
      img.data[i + 1] = g * 255
      img.data[i + 2] = 128
      img.data[i + 3] = 255
    }
  }
  c.putImageData(img, 0, 0)
  const tex = PIXI.Texture.from(canvas)
  tex.source.addressMode = 'repeat'
  return tex
}
