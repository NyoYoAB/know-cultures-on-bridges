#!/usr/bin/env node
// Crossword layout helper (S-06). Authors write sentences, answers and distractors; this tool
// finds a compact crossing placement (row, col, dir) and the grid size, and checks the result with
// the validator.
//
// Usage: node content/tools/layout.mjs <level.json> [--dry-run]
//   Writes the placement into the file, or prints it with --dry-run. Exit code 1 when no valid
//   placement exists (the reason is printed).
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { validateLevel } from './validate.mjs'

const key = (r, c) => `${r},${c}`
const NODE_LIMIT = 50000
/** Validator codes that a different placement can change. */
const LAYOUT_CODES = new Set(['grid', 'crossing-letter', 'crossing', 'distractor-crossing'])

/**
 * @typedef {{ id: string, answer: string, row: number, col: number, dir: 'across' | 'down' }} Placed
 */

/** Cells of a placement. */
function cellsOf(p) {
  return [...p.answer].map((ch, i) => (p.dir === 'across' ? { r: p.row, c: p.col + i, ch } : { r: p.row + i, c: p.col, ch }))
}

/**
 * Can the word be placed here, given the occupied cells? Returns the number of crossings, or -1.
 * The rules match the validator: same letter in shared cells, perpendicular crossings only, no
 * touching at the ends or along the sides.
 * @param {Map<string, { ch: string, dirs: string[] }>} grid
 * @param {Placed} p
 */
function fit(grid, p) {
  const across = p.dir === 'across'
  const len = p.answer.length
  const before = across ? key(p.row, p.col - 1) : key(p.row - 1, p.col)
  const after = across ? key(p.row, p.col + len) : key(p.row + len, p.col)
  if (grid.has(before) || grid.has(after)) return -1
  let crossings = 0
  for (const { r, c, ch } of cellsOf(p)) {
    const cell = grid.get(key(r, c))
    if (cell) {
      if (cell.ch !== ch || cell.dirs.includes(p.dir) || cell.dirs.length > 1) return -1
      crossings++
    } else {
      const sides = across ? [key(r - 1, c), key(r + 1, c)] : [key(r, c - 1), key(r, c + 1)]
      if (sides.some((k) => grid.has(k))) return -1
    }
  }
  return crossings
}

function addTo(grid, p) {
  for (const { r, c, ch } of cellsOf(p)) {
    const k = key(r, c)
    const cell = grid.get(k)
    if (cell) cell.dirs.push(p.dir)
    else grid.set(k, { ch, dirs: [p.dir] })
  }
}

function removeFrom(grid, p) {
  for (const { r, c } of cellsOf(p)) {
    const k = key(r, c)
    const cell = grid.get(k)
    if (cell.dirs.length > 1) cell.dirs.splice(cell.dirs.indexOf(p.dir), 1)
    else grid.delete(k)
  }
}

/** Bounding box of placements. */
function bounds(placed) {
  let r0 = Infinity, c0 = Infinity, r1 = -Infinity, c1 = -Infinity
  for (const p of placed) for (const { r, c } of cellsOf(p)) { r0 = Math.min(r0, r); c0 = Math.min(c0, c); r1 = Math.max(r1, r); c1 = Math.max(c1, c) }
  return { r0, c0, rows: r1 - r0 + 1, cols: c1 - c0 + 1 }
}

/** Candidate placements of a word that cross at least one placed word. */
function candidates(grid, word, id) {
  const out = []
  const seen = new Set()
  for (const [k, cell] of grid) {
    if (cell.dirs.length > 1) continue
    const [r, c] = k.split(',').map(Number)
    const dir = cell.dirs[0] === 'across' ? 'down' : 'across'
    for (let i = 0; i < word.length; i++) {
      if (word[i] !== cell.ch) continue
      const p = dir === 'across' ? { id, answer: word, dir, row: r, col: c - i } : { id, answer: word, dir, row: r - i, col: c }
      const sig = `${p.dir}:${p.row}:${p.col}`
      if (seen.has(sig)) continue
      seen.add(sig)
      const n = fit(grid, p)
      if (n > 0) out.push({ p, n })
    }
  }
  return out.sort((a, b) => b.n - a.n)
}

/** Apply placements to a copy of the level, moved so the top-left cell is (0, 0). */
function applyLayout(level, placed, minSize = 3) {
  const b = bounds(placed)
  const byId = new Map(placed.map((p) => [p.id, p]))
  return {
    ...level,
    grid: { cols: Math.max(minSize, b.cols), rows: Math.max(minSize, b.rows) },
    blanks: level.blanks.map((bl) => {
      const p = byId.get(bl.id)
      return { ...bl, dir: p.dir, row: p.row - b.r0, col: p.col - b.c0 }
    }),
  }
}

/**
 * Find a compact layout. All blanks are linked when possible. Tutorial levels (w1, levels 1 to 3)
 * may leave blanks unlinked: the largest group of blanks that can be linked is placed, and the
 * other blanks go on their own rows below. Every level still needs at least one crossing (FR-01).
 * @param {any} level  A level; row, col and dir of blanks are ignored.
 * @returns {{ level: any, problems: string[] }}
 */
export function layoutLevel(level) {
  const blanks = level.blanks.slice().sort((a, b) => b.answer.length - a.answer.length || a.id.localeCompare(b.id))
  if (!blanks.length) return { level, problems: ['the level has no blanks'] }
  // Report content errors first: they are not layout problems and no placement can fix them.
  const islands = blanks.map((b, i) => ({ id: b.id, answer: b.answer, dir: /** @type {'across'} */ ('across'), row: i * 2, col: 0 }))
  const contentErrors = validateLevel(applyLayout(level, islands)).errors.filter((e) => !LAYOUT_CODES.has(e.code))
  if (contentErrors.length) return { level, problems: contentErrors.map((e) => `[${e.code}] ${e.message}`) }

  let nodes = 0
  const linked = search(level, blanks, () => ++nodes > NODE_LIMIT)
  if (linked) return { level: linked, problems: [] }

  const tutorial = level.world === 'w1' && level.order <= 3
  if (tutorial) {
    // Largest linked group first; the rest become islands. At least two blanks must cross.
    for (let size = blanks.length - 1; size >= 2; size--) {
      let best = null
      for (const group of combinations(blanks, size)) {
        nodes = 0
        const candidate = search(level, group, () => ++nodes > NODE_LIMIT)
        if (candidate && (!best || area(candidate) < area(best))) best = candidate
      }
      if (best) return { level: best, problems: [] }
    }
  }
  const hints = safeCrossingHints(level)
  const why = nodes > NODE_LIMIT
    ? `search stopped after ${NODE_LIMIT} steps; try fewer or shorter blanks`
    : tutorial
      ? 'no two blanks can cross with valid distractors; every level needs at least one crossing (FR-01)'
      : 'no placement links every blank with valid crossings and distractors; change an answer so it shares letters with another, or change distractors that match the answer at the crossing letters'
  return { level, problems: [why, ...hints] }
}

const area = (lv) => lv.grid.rows * lv.grid.cols + Math.abs(lv.grid.rows - lv.grid.cols)

function* combinations(items, size, start = 0, acc = []) {
  if (acc.length === size) { yield acc.slice(); return }
  for (let i = start; i < items.length; i++) {
    acc.push(items[i])
    yield* combinations(items, size, i + 1, acc)
    acc.pop()
  }
}

/**
 * Backtracking search that links the given blanks into one crossing group. Blanks of the level that
 * are not in `group` are put below the group, one per row, two rows apart. Returns the most compact
 * valid level, or null.
 */
function search(level, group, stop) {
  /** @type {Map<string, { ch: string, dirs: string[] }>} */
  const grid = new Map()
  /** @type {Placed[]} */
  const placed = []
  let best = null
  const inGroup = new Set(group.map((b) => b.id))
  const rest = level.blanks.filter((b) => !inGroup.has(b.id))
  const withIslands = (ps) => {
    if (!rest.length) return ps
    const b = bounds(ps)
    const below = b.r0 + b.rows + 1
    return [...ps, ...rest.map((bl, i) => ({ id: bl.id, answer: bl.answer, dir: /** @type {'across'} */ ('across'), row: below + i * 2, col: b.c0 }))]
  }
  const score = (ps) => { const b = bounds(ps); return b.rows * b.cols + Math.abs(b.rows - b.cols) }
  const unplaced = new Set(group.slice(1).map((b) => b.id))
  const byId = new Map(group.map((b) => [b.id, b]))
  const seen = new Set()
  const dfs = () => {
    if (stop()) return
    if (best && score(placed) >= best.score) return // a partial layout only grows
    if (unplaced.size === 0) {
      const all = withIslands(placed)
      const candidate = applyLayout(level, all)
      if (!validateLevel(candidate).errors.length) best = { score: score(placed), level: candidate }
      return
    }
    // Any unplaced blank that can cross the placed ones may come next: in the only valid layout a
    // blank can cross a blank that is not placed yet, so a fixed order can miss solutions.
    // Blanks with fewer options go first; `seen` stops the same set of placements twice.
    const options = []
    for (const id of unplaced) {
      const b = /** @type {any} */ (byId.get(id))
      const cs = candidates(grid, b.answer, b.id)
      if (cs.length) options.push({ id, cs })
    }
    options.sort((x, y) => x.cs.length - y.cs.length)
    for (const { id, cs } of options) {
      unplaced.delete(id)
      for (const { p } of cs) {
        addTo(grid, p); placed.push(p)
        const sig = placed.map((q) => `${q.id}:${q.dir}:${q.row}:${q.col}`).sort().join('|')
        if (!seen.has(sig)) { seen.add(sig); dfs() }
        placed.pop(); removeFrom(grid, p)
      }
      unplaced.add(id)
    }
  }
  const first = { id: group[0].id, answer: group[0].answer, dir: /** @type {'across'} */ ('across'), row: 0, col: 0 }
  addTo(grid, first); placed.push(first)
  dfs()
  return best ? best.level : null
}

/**
 * Letter positions where a blank can cross: every distractor must differ from the answer there
 * (FR-02 rule). Blanks with no such position can never be crossed, which blocks the layout.
 * @param {any} level
 */
export function safePositions(blank) {
  const wrong = blank.options.filter((o) => o !== blank.answer)
  return [...blank.answer].map((_, i) => i).filter((i) => wrong.every((o) => o[i] !== blank.answer[i]))
}

function safeCrossingHints(level) {
  return level.blanks.map((b) => {
    const safe = safePositions(b)
    const letters = safe.map((i) => `${b.answer[i]}(${i + 1})`).join(', ')
    return safe.length
      ? `${b.id} "${b.answer}" can cross only at: ${letters}`
      : `${b.id} "${b.answer}" cannot cross anywhere: each letter matches some distractor. Use distractors that differ from the answer in the same letter.`
  })
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith('--'))
  if (!file) { console.log('usage: node content/tools/layout.mjs <level.json> [--dry-run]'); return 1 }
  const level = JSON.parse(fs.readFileSync(file, 'utf8'))
  const started = Date.now()
  const { level: out, problems } = layoutLevel(level)
  if (problems.length) { for (const p of problems) console.log(`error ${level.id ?? file}: ${p}`); return 1 }
  const text = JSON.stringify(out, null, 2) + '\n'
  if (argv.includes('--dry-run')) process.stdout.write(text)
  else fs.writeFileSync(file, text)
  console.log(`${out.id}: ${out.blanks.length} blanks in a ${out.grid.cols} x ${out.grid.rows} grid (${Date.now() - started} ms)`)
  console.log(renderGrid(out))
  return 0
}

/** Plain-text picture of the grid, for the terminal and the review pack. */
export function renderGrid(level) {
  const rows = Array.from({ length: level.grid.rows }, () => Array(level.grid.cols).fill('·'))
  for (const b of level.blanks) {
    ;[...b.answer].forEach((ch, i) => {
      const r = b.dir === 'across' ? b.row : b.row + i
      const c = b.dir === 'across' ? b.col + i : b.col
      if (rows[r] && c < rows[r].length) rows[r][c] = ch.toUpperCase()
    })
  }
  return rows.map((r) => r.join(' ')).join('\n')
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2))
}
