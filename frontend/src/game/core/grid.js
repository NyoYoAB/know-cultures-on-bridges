// Crossing grid: which blank letters share which cells (FR-01).
/** @typedef {import('./types.js').Level} Level */
/** @typedef {import('./types.js').Blank} Blank */
/** @typedef {import('./types.js').Cell} Cell */
/** @typedef {import('./types.js').Crossing} Crossing */

/** @param {number} row @param {number} col */
export const cellKey = (row, col) => `${row},${col}`

/**
 * Cells of one blank, in letter order.
 * @param {Pick<Blank, 'row' | 'col' | 'dir'>} blank
 * @param {number} length
 * @returns {{ row: number, col: number }[]}
 */
export function blankCells(blank, length) {
  const out = []
  for (let i = 0; i < length; i++) {
    out.push(blank.dir === 'across' ? { row: blank.row, col: blank.col + i } : { row: blank.row + i, col: blank.col })
  }
  return out
}

/**
 * Build the grid of a level: every used cell with the blanks that use it, and the crossings.
 * It does not judge the level; see validateGrid() for the checks.
 * @param {Pick<Level, 'blanks'>} level
 * @returns {{ cells: Map<string, Cell>, crossings: Crossing[] }}
 */
export function buildGrid(level) {
  /** @type {Map<string, Cell>} */
  const cells = new Map()
  for (const blank of level.blanks) {
    blankCells(blank, blank.answer.length).forEach(({ row, col }, index) => {
      const key = cellKey(row, col)
      const cell = cells.get(key) ?? { row, col, refs: [] }
      cell.refs.push({ blankId: blank.id, index })
      cells.set(key, cell)
    })
  }
  /** @type {Crossing[]} */
  const crossings = []
  for (const cell of cells.values()) {
    for (let i = 0; i < cell.refs.length; i++) {
      for (let j = i + 1; j < cell.refs.length; j++) {
        crossings.push({ row: cell.row, col: cell.col, a: cell.refs[i], b: cell.refs[j] })
      }
    }
  }
  return { cells, crossings }
}

/**
 * Crossings of one blank, seen from that blank.
 * @param {Crossing[]} crossings
 * @param {string} blankId
 * @returns {{ index: number, otherId: string, otherIndex: number, row: number, col: number }[]}
 */
export function crossingsOf(crossings, blankId) {
  const out = []
  for (const c of crossings) {
    if (c.a.blankId === blankId) out.push({ index: c.a.index, otherId: c.b.blankId, otherIndex: c.b.index, row: c.row, col: c.col })
    else if (c.b.blankId === blankId) out.push({ index: c.b.index, otherId: c.a.blankId, otherIndex: c.a.index, row: c.row, col: c.col })
  }
  return out.sort((x, y) => x.index - y.index)
}

/**
 * Letters of a blank that the player already knows from filled crossing blanks.
 * Returns one entry per letter: the letter, or null when it is not known.
 * @param {Pick<Level, 'blanks'>} level
 * @param {Crossing[]} crossings
 * @param {string} blankId
 * @param {Record<string, string>} filled  blankId -> word the player filled (correct answers only)
 * @returns {(string | null)[]}
 */
export function knownLetters(level, crossings, blankId, filled) {
  const blank = level.blanks.find((b) => b.id === blankId)
  if (!blank) throw new Error(`unknown blank ${blankId}`)
  /** @type {(string | null)[]} */
  const letters = Array.from({ length: blank.answer.length }, () => null)
  for (const x of crossingsOf(crossings, blankId)) {
    const word = filled[x.otherId]
    if (word) letters[x.index] = word[x.otherIndex]
  }
  return letters
}

/**
 * True when the crossing graph links every blank (one connected group).
 * @param {Pick<Level, 'blanks'>} level
 * @param {Crossing[]} crossings
 */
export function isConnected(level, crossings) {
  if (level.blanks.length <= 1) return true
  /** @type {Map<string, Set<string>>} */
  const adj = new Map(level.blanks.map((b) => [b.id, new Set()]))
  for (const c of crossings) {
    adj.get(c.a.blankId)?.add(c.b.blankId)
    adj.get(c.b.blankId)?.add(c.a.blankId)
  }
  const seen = new Set([level.blanks[0].id])
  const stack = [level.blanks[0].id]
  while (stack.length) {
    const id = /** @type {string} */ (stack.pop())
    for (const n of adj.get(id) ?? []) if (!seen.has(n)) { seen.add(n); stack.push(n) }
  }
  return seen.size === level.blanks.length
}
