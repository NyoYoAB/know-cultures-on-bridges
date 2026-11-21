// Build the world art:  cd frontend/tools/art && npm install && npm run build
// Draws each layer as SVG by code, rasterises it with sharp (libvips), and writes WebP files at 1x and 2x:
//   frontend/src/assets/worlds/<world>/<layer>@1x.webp and @2x.webp, plus worlds/art-manifest.json.
// Same input, same output.

import { Buffer } from 'node:buffer'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { TILE_W } from './svgkit.mjs'
import * as w1 from './world1.mjs'
import * as w2 from './world2.mjs'
import * as w3 from './world3.mjs'
import * as w4 from './world4.mjs'
import * as w5 from './world5.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const outRoot = join(here, '..', '..', 'src', 'assets', 'worlds')
const WORLDS = { w1, w2, w3, w4, w5 }
const QUALITY = { '1x': 78, '2x': 72 }

const manifest = { version: 1, tileWidth: TILE_W, scales: ['1x', '2x'], worlds: {} }

for (const [id, mod] of Object.entries(WORLDS)) {
  mkdirSync(join(outRoot, id), { recursive: true })
  manifest.worlds[id] = { layers: {}, bytes: { '1x': 0, '2x': 0 } }
  for (const [name, make] of Object.entries(mod.LAYERS)) {
    const svg = Buffer.from(make())
    const g = mod.GEOMETRY[name]
    manifest.worlds[id].layers[name] = { y: g.y, height: g.h, width: TILE_W, files: {} }
    for (const [scale, density] of [['1x', 72], ['2x', 144]]) {
      const buf = await sharp(svg, { density }).webp({ quality: QUALITY[scale], alphaQuality: 90, effort: 5 }).toBuffer()
      const file = `${name}@${scale}.webp`
      writeFileSync(join(outRoot, id, file), buf)
      manifest.worlds[id].layers[name].files[scale] = { file, bytes: buf.length }
      manifest.worlds[id].bytes[scale] += buf.length
    }
  }
  console.log(`${id}: 1x ${(manifest.worlds[id].bytes['1x'] / 1024).toFixed(0)} KB, 2x ${(manifest.worlds[id].bytes['2x'] / 1024).toFixed(0)} KB`)
}
writeFileSync(join(outRoot, 'art-manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
