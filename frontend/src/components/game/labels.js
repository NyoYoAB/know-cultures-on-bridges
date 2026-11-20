// Pure helpers for the puzzle components: accessible labels, sentence parsing and key handling.
// No React here, so everything is tested in Node.

const ORDINAL_LETTER = (l) => l.toUpperCase()

/** Split "I drink {b1} today." into text and blank parts. */
export function parseSentence(text) {
  const parts = []
  const re = /\{([A-Za-z0-9_-]+)\}/g
  let last = 0
  let m
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ type: 'text', value: text.slice(last, m.index) })
    parts.push({ type: 'blank', id: m[1] })
    last = re.lastIndex
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last) })
  return parts
}

function joinList(items) {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

/**
 * Screen reader label of a blank, for example:
 *   "Blank 2 of 5, 6 letters, letter R in position 3"
 *   "Blank 2 of 5, 6 letters, letters R in position 3 and E in position 5, crossing with blank 3"
 *   "Blank 2 of 5, filled: river"
 * @param {{ n: number, of: number, length: number, letters?: string[], crossings?: number[], crossesWith?: number[], filledWord?: string | null, hintsLeftNote?: string }} b
 */
export function blankLabel(b) {
  const head = `Blank ${b.n} of ${b.of}`
  if (b.filledWord) return `${head}, filled: ${b.filledWord}`
  const parts = [head, `${b.length} ${b.length === 1 ? 'letter' : 'letters'}`]
  const known = (b.letters ?? []).map((l, i) => (l ? `${ORDINAL_LETTER(l)} in position ${i + 1}` : null)).filter(Boolean)
  if (known.length) parts.push(`${known.length === 1 ? 'letter' : 'letters'} ${joinList(known)}`)
  else parts.push('empty')
  if (b.crossesWith?.length) parts.push(`crossing with ${b.crossesWith.length === 1 ? 'blank' : 'blanks'} ${joinList(b.crossesWith.map(String))}`)
  return parts.join(', ')
}

/** Text for the star rating and the live region. */
export function starsLabel(value, max = 3) {
  return `${value} of ${max} ${max === 1 ? 'star' : 'stars'}`
}

/** Text for the crossing map summary. */
export function mapLabel({ rows, cols, filled, crossings }) {
  return `Crossing map, ${rows} rows by ${cols} columns, ${filled} ${filled === 1 ? 'letter' : 'letters'} placed, ${crossings} ${crossings === 1 ? 'crossing' : 'crossings'}`
}

/** Feedback line for the live region (Architect text: "Correct. The bridge is filled. 3 blanks left."). */
export function feedbackText({ kind, blanksLeft, explanation, word }) {
  if (kind === 'correct') {
    if (blanksLeft === 0) return 'Correct. The bridge is complete.'
    return `Correct. ${blanksLeft} ${blanksLeft === 1 ? 'blank' : 'blanks'} left.`
  }
  if (kind === 'wrong') return explanation ? `Not this one${word ? `: ${word}` : ''}. ${explanation}` : `Not this one${word ? `: ${word}` : ''}. Try another word.`
  return ''
}

/** Index to focus next in a radio group of `count` items. Returns null when the key does not move focus. */
export function nextFocusIndex(current, key, count) {
  if (count <= 0) return null
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % count
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + count) % count
    case 'Home':
      return 0
    case 'End':
      return count - 1
    default:
      return null
  }
}

/** Option index (0-based) for the number keys 1 to 4, or null. */
export function optionIndexFromKey(key, count) {
  if (!/^[1-9]$/.test(key)) return null
  const i = Number(key) - 1
  return i < count ? i : null
}
