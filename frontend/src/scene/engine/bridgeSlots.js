// Placeholder bridge layout and anchor maths, used until S-18 provides real bridge renderers.
// A bridge spec is { type, slots: [{ id, kind: 'sentence' | 'blank', weight }] }.
// Slots are laid out left to right along the deck in proportion to their weight.

export const DECK = { x: 330, y: 560, width: 940, height: 54 }

/** Anchor rectangles in design px (world space, before camera and fit). Pure. */
export function layoutSlots(spec, deck = DECK) {
  const slots = spec?.slots ?? []
  const total = slots.reduce((s, c) => s + (c.weight ?? 1), 0) || 1
  const gap = 8
  let x = deck.x
  return slots.map((s) => {
    const w = ((s.weight ?? 1) / total) * (deck.width - gap * (slots.length - 1))
    const sentence = s.kind === 'sentence'
    const rect = { id: s.id, kind: s.kind ?? 'blank', x, y: deck.y - (sentence ? 92 : 0), width: w, height: sentence ? 80 : deck.height }
    x += w + gap
    return rect
  })
}

/** Design px (world space) to CSS px inside the container. camPx is the camera position in design px. */
export function toScreen(rect, fit, camPx = 0) {
  return {
    id: rect.id,
    kind: rect.kind,
    x: fit.x + (rect.x - camPx) * fit.scale,
    y: fit.y + rect.y * fit.scale,
    width: rect.width * fit.scale,
    height: rect.height * fit.scale,
  }
}
