// World art: WebP tiles made by tools/art (S-19, S-20). A tile repeats without a seam, so one file covers
// the scene while the camera pans. If a world has no art or a file fails to load, the procedural layer stays.

import manifest from '../../assets/worlds/art-manifest.json'

// Vite turns each file into a hashed URL and keeps it out of the main bundle until it is used.
const URLS = import.meta.glob('../../assets/worlds/*/*.webp', { eager: true, query: '?url', import: 'default' })

/** Which art layer (far, mid, foreground) a layer definition uses, or null. */
export function artNameFor(def) {
  if (def.kind !== 'ridge') return null
  if (def.foreground) return 'foreground'
  return def.color === 'far' || def.color === 'mid' ? def.color : null
}

/** Pick the file scale: 2x only for sharp screens on the high and medium tiers. */
export function artScale(devicePixelRatio, tier) {
  return devicePixelRatio >= 1.5 && tier.maxResolution >= 1.5 ? '2x' : '1x'
}

/** URLs of all tiles of a world at a scale: { far: { url, geometry }, ... } or null when the world has no art. */
export function worldArtFiles(worldId, scale) {
  const world = manifest.worlds[worldId]
  if (!world) return null
  const out = {}
  for (const [name, layer] of Object.entries(world.layers)) {
    const file = layer.files[scale]?.file
    const url = file ? URLS[`../../assets/worlds/${worldId}/${file}`] : null
    if (url) out[name] = { url, y: layer.y, height: layer.height, scale }
  }
  return Object.keys(out).length ? out : null
}

// How many worlds use each file. A file is unloaded only when the last user lets go: loading the same world
// again (replay) must not destroy the textures of the world that is still on screen.
const users = new Map()

/** Load the textures. A failed file is left out (that layer stays procedural). */
export async function loadWorldArt(PIXI, worldId, scale) {
  const files = worldArtFiles(worldId, scale)
  if (!files) return null
  const resolution = scale === '2x' ? 2 : 1
  const art = {}
  await Promise.all(
    Object.entries(files).map(async ([name, f]) => {
      try {
        const texture = await PIXI.Assets.load({ src: f.url, data: { resolution } })
        // Repeat sideways only. Repeating up and down would blend the top row with the bottom row (a faint line).
        texture.source.style.addressModeU = 'repeat'
        texture.source.style.addressModeV = 'clamp-to-edge'
        users.set(f.url, (users.get(f.url) ?? 0) + 1)
        art[name] = { texture, y: f.y, height: f.height, url: f.url }
      } catch (err) {
        console.warn(`World art ${worldId}/${name} failed to load; using the procedural layer`, err)
      }
    }),
  )
  return Object.keys(art).length ? art : null
}

export function unloadWorldArt(PIXI, art) {
  if (!art) return
  for (const a of Object.values(art)) {
    const left = (users.get(a.url) ?? 1) - 1
    if (left > 0) users.set(a.url, left)
    else {
      users.delete(a.url)
      PIXI.Assets.unload(a.url).catch(() => {})
    }
  }
}
