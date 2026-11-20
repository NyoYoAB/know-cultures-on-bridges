// Colour helpers for procedural art. Colours are '#rrggbb' strings in world palettes and numbers inside Pixi.

export function hexToNumber(hex) {
  return typeof hex === 'number' ? hex : parseInt(hex.slice(1), 16)
}

/** Mix two colours ('#rrggbb' strings or numbers). t = 0 gives a, t = 1 gives b. Returns a number. */
export function mix(a, b, t) {
  const ca = hexToNumber(a)
  const cb = hexToNumber(b)
  const ch = (shift) => {
    const x = (ca >> shift) & 255
    const y = (cb >> shift) & 255
    return Math.round(x + (y - x) * t)
  }
  return (ch(16) << 16) | (ch(8) << 8) | ch(0)
}

export function numberToCss(n) {
  return `#${n.toString(16).padStart(6, '0')}`
}
