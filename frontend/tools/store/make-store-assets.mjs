// Make the app icon, splash screen and store graphics from the SVG icon source.
//   cd frontend/tools/store && npm install && npm run build
// Output goes to frontend/resources/ (the folder @capacitor/assets reads) and frontend/resources/store/.
// Everything is drawn by code from public/icons/icon-source.svg: no photo, no stock file, no AI image, no text
// (no font to license; the app name comes from the store listing and the app label).

import { Buffer } from 'node:buffer'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..', '..')
const out = join(root, 'resources')
const storeOut = join(out, 'store')
mkdirSync(storeOut, { recursive: true })

const source = readFileSync(join(root, 'public', 'icons', 'icon-source.svg'), 'utf8')
// The bridge and the traveller are the part of the source after the bridge comment, up to the closing tag.
const bridgeArt = source.slice(source.indexOf('<!-- bridge -->'), source.lastIndexOf('</svg>'))

const DAY = { top: '#f4c6d0', bottom: '#f7f1e3', sun: '#fff1d0', hillFar: '#c9d9d2', hillNear: '#6fa58c', waterTop: '#6f94a3', waterBottom: '#2e4a62', glow: 0.35 }
const NIGHT = { top: '#23264f', bottom: '#2aa3a3', sun: '#fdf2d2', hillFar: '#2f6b3f', hillNear: '#1d3a3a', waterTop: '#2aa3a3', waterBottom: '#0e1030', glow: 0.25 }

const defs = (p) => `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.top}"/><stop offset="1" stop-color="${p.bottom}"/></linearGradient>
  <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.waterTop}"/><stop offset="1" stop-color="${p.waterBottom}"/></linearGradient>
</defs>`

/** Scenery only (no bridge): sky, sun or moon, two hill bands, water. Drawn in a w x h box, horizon at 66 %. */
function scenery(w, h, p, night = false) {
  const hz = h * 0.66
  const sunR = Math.min(w, h) * 0.11
  const stars = night ? Array.from({ length: 36 }, (_, i) => `<circle cx="${((i * 0.754877666) % 1) * w}" cy="${((i * 0.569840291) % 1) * hz * 0.7}" r="${1.5 + (i % 3)}" fill="#fff" opacity="${0.5 + (i % 4) * 0.12}"/>`).join('') : ''
  return `<rect width="${w}" height="${h}" fill="url(#sky)"/>${stars}
  <circle cx="${w * 0.68}" cy="${hz * 0.62}" r="${sunR * 1.6}" fill="${p.sun}" opacity="${p.glow}"/>
  <circle cx="${w * 0.68}" cy="${hz * 0.62}" r="${sunR}" fill="${p.sun}"/>
  <path d="M0 ${hz - h * 0.1} C${w * 0.15} ${hz - h * 0.2} ${w * 0.3} ${hz - h * 0.19} ${w * 0.45} ${hz - h * 0.12} C${w * 0.62} ${hz - h * 0.22} ${w * 0.8} ${hz - h * 0.19} ${w} ${hz - h * 0.12} L${w} ${hz + 4} L0 ${hz + 4} Z" fill="${p.hillFar}"/>
  <path d="M0 ${hz - h * 0.04} C${w * 0.18} ${hz - h * 0.1} ${w * 0.4} ${hz - h * 0.08} ${w * 0.55} ${hz - h * 0.03} C${w * 0.75} ${hz - h * 0.1} ${w * 0.9} ${hz - h * 0.06} ${w} ${hz - h * 0.04} L${w} ${hz + 4} L0 ${hz + 4} Z" fill="${p.hillNear}"/>
  <rect y="${hz}" width="${w}" height="${h - hz}" fill="url(#water)"/>
  <g fill="#fff" opacity="0.25">${[0.12, 0.35, 0.58, 0.8].map((x, i) => `<rect x="${w * x}" y="${hz + (h - hz) * (0.25 + (i % 2) * 0.3)}" width="${w * 0.08}" height="${Math.max(3, h * 0.006)}" rx="${h * 0.003}"/>`).join('')}</g>`
}

/** The bridge and the traveller, scaled by s and centred at (cx, cy). The source art is centred near (256, 300). */
const bridge = (cx, cy, s) => `<g transform="translate(${cx} ${cy}) scale(${s}) translate(-256 -300)">${bridgeArt}</g>`

const svg = (w, h, inner, p) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs(p)}${inner}</svg>`)

const files = []
async function write(name, buffer, opts = {}) {
  const path = join(opts.store ? storeOut : out, name)
  writeFileSync(path, buffer)
  const meta = await sharp(buffer).metadata()
  files.push({ name: (opts.store ? 'store/' : '') + name, width: meta.width, height: meta.height, alpha: meta.hasAlpha, bytes: buffer.length })
}
const png = (s) => sharp(s, { density: 72 }).png({ compressionLevel: 9 }).toBuffer()
// Opaque version (no alpha channel): for the icon, background, splash and store pictures.
const opaque = (s) => sharp(s, { density: 72 }).flatten({ background: '#f7f1e3' }).removeAlpha().png({ compressionLevel: 9 }).toBuffer()

// ---- App icon (1024 x 1024) ----
// Full icon: the source art itself, full bleed.
const iconSvg = Buffer.from(source.replace('<svg ', '<svg width="1024" height="1024" '))
await write('icon-only.png', await opaque(iconSvg))

// Adaptive icon: background (scenery) and foreground (bridge and traveller inside the central safe zone, 66 %).
await write('icon-background.png', await opaque(svg(1024, 1024, scenery(1024, 1024, DAY), DAY)))
await write('icon-foreground.png', await png(svg(1024, 1024, bridge(512, 560, 1.72), DAY)))

// ---- Splash screen (2732 x 2732, the logo mark inside the central safe zone) ----
for (const [name, p, night] of [['splash.png', DAY, false], ['splash-dark.png', NIGHT, true]]) {
  await write(name, await opaque(svg(2732, 2732, scenery(2732, 2732, p, night) + bridge(1366, 1500, 3.1), p)))
}

// ---- Store graphics ----
// Apple App Store icon: 1024 x 1024, no transparency, no rounded corners (Apple rounds it).
await write('app-store-icon-1024.png', await sharp(await png(iconSvg)).flatten({ background: '#f7f1e3' }).removeAlpha().png().toBuffer(), { store: true })
// Google Play icon: 512 x 512.
await write('play-icon-512.png', await sharp(await opaque(iconSvg)).resize(512, 512).png().toBuffer(), { store: true })
// Google Play feature graphic: 1024 x 500.
await write('play-feature-graphic-1024x500.png', await opaque(svg(1024, 500, scenery(1024, 500, DAY) + bridge(512, 330, 1.25), DAY)), { store: true })

writeFileSync(join(out, 'manifest.json'), JSON.stringify({ source: 'public/icons/icon-source.svg', files }, null, 2) + '\n')
for (const f of files) console.log(`${f.name}: ${f.width}x${f.height}${f.alpha ? ' alpha' : ''}, ${(f.bytes / 1024).toFixed(0)} KB`)
