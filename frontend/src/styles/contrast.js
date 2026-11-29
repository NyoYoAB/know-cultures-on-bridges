// WCAG 2.2 contrast maths (SC 1.4.3 and 1.4.11). Used by the token tests.

export function parseHex(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) throw new Error(`Not a 6 digit hex colour: ${hex}`)
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function channel(v) {
  const s = v / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function luminance(hex) {
  const [r, g, b] = parseHex(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrastRatio(a, b) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

// Read custom properties from a CSS string. Returns { ':root': {...}, ':root[data-world="w1"]': {...} }.
export function parseTokenBlocks(css) {
  const blocks = {}
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const re = /(:root[^{@]*)\{([^{}]*)\}/g
  let m
  while ((m = re.exec(stripped))) {
    const selector = m[1].trim().replace(/"/g, "'")
    const props = (blocks[selector] ??= {})
    for (const decl of m[2].split(';')) {
      const i = decl.indexOf(':')
      if (i > 0) props[decl.slice(0, i).trim()] = decl.slice(i + 1).trim()
    }
  }
  return blocks
}
