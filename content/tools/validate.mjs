#!/usr/bin/env node
// Content validator (S-05, FR-01, FR-02, FR-08, FR-15). It uses the same game core as the app.
//
// Usage:
//   node content/tools/validate.mjs [--release] [--json] [path ...]
//   Paths are level files or folders (default: content/worlds). Exit code 1 on any error.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import { blankCells, buildGrid, cellKey, crossingsOf, engineBridgeType, isConnected, readingOrder } from '../../frontend/src/game/core/index.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(here, '..', '..')
const schema = JSON.parse(fs.readFileSync(path.join(repoRoot, 'content', 'schema', 'level.schema.json'), 'utf8'))
const ajv = new Ajv2020({ allErrors: true, strict: true })
const checkSchema = ajv.compile(schema)

export const CEFR_RANK = { A1: 1, A2: 2, B1: 3, B2: 4 }
/** Allowed CEFR band per world (writing guide). */
export const WORLD_BAND = { w1: ['A1', 'A1'], w2: ['A1', 'A2'], w3: ['A2', 'B1'], w4: ['B1', 'B1'], w5: ['B1', 'B2'] }

/**
 * @typedef {{ code: string, level: string, message: string }} Problem
 */

/** Tutorial levels may have blanks with no crossing (writing guide). */
const isTutorial = (level) => level.world === 'w1' && level.order <= 3

const words = (text) => text.replace(/\{b\d+\}/g, 'x').split(/\s+/).filter(Boolean).length

/**
 * Check one level. Returns errors and warnings; never throws for bad content.
 * @param {any} level
 * @param {{ file?: string, release?: boolean }} [opts]
 * @returns {{ errors: Problem[], warnings: Problem[] }}
 */
export function validateLevel(level, opts = {}) {
  const id = level && typeof level.id === 'string' ? level.id : (opts.file ?? '?')
  /** @type {Problem[]} */ const errors = []
  /** @type {Problem[]} */ const warnings = []
  const err = (code, message) => errors.push({ code, level: id, message })
  const warn = (code, message) => warnings.push({ code, level: id, message })

  if (!checkSchema(level)) {
    for (const e of checkSchema.errors ?? []) err('schema', `${e.instancePath || '(root)'} ${e.message}`)
    return { errors, warnings } // the other checks need a well-formed level
  }

  // IDs and file name
  const expectedId = `${level.world}-l${String(level.order).padStart(2, '0')}`
  if (level.id !== expectedId) err('id', `id must be ${expectedId} for world ${level.world} order ${level.order}`)
  if (opts.file && path.basename(opts.file, '.json') !== level.id) err('id', `file name must be ${level.id}.json`)
  const dup = (list, what) => {
    const seen = new Set()
    for (const x of list) { if (seen.has(x.id)) err('id', `duplicate ${what} id ${x.id}`); seen.add(x.id) }
  }
  dup(level.sentences, 'sentence')
  dup(level.blanks, 'blank')
  const markers = readingOrder(level)
  const blankIds = new Set(level.blanks.map((b) => b.id))
  for (const m of markers) if (!blankIds.has(m)) err('id', `{${m}} in a sentence has no blank`)
  for (const b of level.blanks) {
    const n = markers.filter((m) => m === b.id).length
    if (n === 0) err('id', `blank ${b.id} is not used in any sentence`)
    if (n > 1) err('id', `blank ${b.id} is used ${n} times`)
  }

  // Answers, options and explanations
  for (const b of level.blanks) {
    if (!b.options.includes(b.answer)) err('answer', `${b.id}: answer "${b.answer}" is not one of the options`)
    for (const o of b.options) {
      if (o === b.answer) continue
      if (o.length !== b.answer.length) err('distractor-length', `${b.id}: distractor "${o}" has ${o.length} letters, the answer has ${b.answer.length}`)
      if (!b.explain[o]) err('explain', `${b.id}: distractor "${o}" has no explanation`)
    }
    for (const k of Object.keys(b.explain)) if (!b.options.includes(k) || k === b.answer) err('explain', `${b.id}: explanation for "${k}", which is not a distractor`)
  }

  // Grid: bounds, letter conflicts, unintended touching
  const { cells, crossings } = buildGrid(level)
  const answerOf = new Map(level.blanks.map((b) => [b.id, b.answer]))
  for (const b of level.blanks) {
    for (const { row, col } of blankCells(b, b.answer.length)) {
      if (row >= level.grid.rows || col >= level.grid.cols) { err('grid', `${b.id} runs outside the ${level.grid.cols} x ${level.grid.rows} grid`); break }
    }
  }
  for (const cell of cells.values()) {
    const letters = new Set(cell.refs.map((r) => answerOf.get(r.blankId)[r.index]))
    if (letters.size > 1) err('crossing-letter', `cell (${cell.row}, ${cell.col}) has different letters: ${cell.refs.map((r) => `${r.blankId}="${answerOf.get(r.blankId)[r.index]}"`).join(', ')}`)
    if (cell.refs.length > 1) {
      const dirs = cell.refs.map((r) => level.blanks.find((b) => b.id === r.blankId).dir)
      if (new Set(dirs).size < dirs.length) err('grid', `cell (${cell.row}, ${cell.col}) is used by two ${dirs[0]} blanks: ${cell.refs.map((r) => r.blankId).join(', ')}`)
    }
  }
  const used = (r, c) => cells.has(cellKey(r, c))
  for (const b of level.blanks) {
    const across = b.dir === 'across'
    const len = b.answer.length
    const before = across ? [b.row, b.col - 1] : [b.row - 1, b.col]
    const after = across ? [b.row, b.col + len] : [b.row + len, b.col]
    if (used(...before) || used(...after)) err('grid', `${b.id} touches another blank at its start or end`)
    blankCells(b, len).forEach(({ row, col }) => {
      if (cells.get(cellKey(row, col)).refs.length > 1) return // a crossing cell
      const sides = across ? [[row - 1, col], [row + 1, col]] : [[row, col - 1], [row, col + 1]]
      if (sides.some(([r, c]) => used(r, c))) err('grid', `${b.id} touches another blank next to cell (${row}, ${col}); this makes an unintended word`)
    })
  }

  // Crossings and the distractor rule (FR-01, FR-02)
  // Every level has at least one crossing. Only the tutorial (w1, levels 1 to 3) may leave blanks unlinked.
  if (crossings.length === 0) err('crossing', 'every level needs at least one crossing')
  else if (!isTutorial(level) && !isConnected(level, crossings)) err('crossing', 'all blanks must be linked into one crossing group')
  for (const b of level.blanks) {
    const xs = crossingsOf(crossings, b.id)
    if (!xs.length) continue
    for (const o of b.options) {
      if (o === b.answer || o.length !== b.answer.length) continue
      if (xs.every((x) => o[x.index] === b.answer[x.index])) {
        err('distractor-crossing', `${b.id}: distractor "${o}" matches the answer at every crossing cell, so a filled crossing does not show it is wrong`)
      }
    }
  }

  // Bridge ids: the scene must know how to draw each one (game/core/bridges.js)
  for (const x of level.sentences) if (engineBridgeType(x.bridge) === null) err('bridge', `${x.id}: bridge "${x.bridge}" is not in the bridge map (frontend/src/game/core/bridges.js)`)

  // Answer leak: no answer may appear as a plain word in any sentence of the level
  const plain = level.sentences.map((x) => ({ id: x.id, words: new Set(x.text.replace(/\{[^}]*\}/g, ' ').toLowerCase().match(/[a-z']+/g) ?? []) }))
  for (const b of level.blanks) {
    for (const p of plain) if (p.words.has(b.answer.toLowerCase())) err('answer-leak', `${b.id}: the answer "${b.answer}" is written in ${p.id}, so the sentence gives it away`)
  }

  // CEFR band of the world
  const band = WORLD_BAND[level.world]
  if (band && (CEFR_RANK[level.cefr] < CEFR_RANK[band[0]] || CEFR_RANK[level.cefr] > CEFR_RANK[band[1]])) {
    err('cefr', `CEFR ${level.cefr} is outside the ${level.world} band ${band[0]}–${band[1]}`)
  }

  // Soft guide checks (warnings)
  for (const s of level.sentences) if (words(s.text) > 16) warn('sentence-length', `${s.id} has ${words(s.text)} words (guide: at most 16)`)

  // Facts (FR-09): a verified fact names the page that was checked and quotes it.
  if (level.fact.status === 'verified' && (!level.fact.url || !level.fact.quote || !level.fact.checked)) {
    err('fact', 'a verified fact needs url, quote and checked (date)')
  }
  if (opts.release && level.fact.status !== 'verified') err('fact', 'the fact is not verified against its source')
  if (opts.release && level.review.status !== 'approved') err('review', 'level is not approved for release (review.status must be "approved")')
  return { errors, warnings }
}

/** Numbers used for the difficulty check of one level. */
export function levelMetrics(level) {
  const sentenceWords = level.sentences.map((s) => words(s.text))
  return {
    blanks: level.blanks.length,
    gridArea: level.grid.cols * level.grid.rows,
    sentenceLength: sentenceWords.reduce((a, b) => a + b, 0) / sentenceWords.length,
    cefr: CEFR_RANK[level.cefr],
  }
}

/**
 * Checks across levels: unique IDs and orders, and difficulty that does not fall from one world to
 * the next (FR-08). Only well-formed levels should be passed in.
 * @param {any[]} levels
 * @returns {{ errors: Problem[], warnings: Problem[] }}
 */
export function validateSet(levels) {
  /** @type {Problem[]} */ const errors = []
  /** @type {Problem[]} */ const warnings = []
  const ids = new Map()
  for (const l of levels) {
    if (ids.has(l.id)) errors.push({ code: 'id', level: l.id, message: `duplicate level id (also in ${ids.get(l.id)})` })
    ids.set(l.id, l.__file ?? '?')
  }
  const byWorld = new Map()
  for (const l of levels) { if (!byWorld.has(l.world)) byWorld.set(l.world, []); byWorld.get(l.world).push(l) }
  const worlds = [...byWorld.keys()].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
  const avg = (ls, k) => ls.reduce((a, l) => a + levelMetrics(l)[k], 0) / ls.length
  for (let i = 1; i < worlds.length; i++) {
    const prev = byWorld.get(worlds[i - 1]); const cur = byWorld.get(worlds[i])
    for (const k of ['blanks', 'gridArea', 'sentenceLength', 'cefr']) {
      const a = avg(prev, k); const b = avg(cur, k)
      if (b + 1e-9 < a) errors.push({ code: 'difficulty', level: worlds[i], message: `average ${k} falls from ${a.toFixed(2)} in ${worlds[i - 1]} to ${b.toFixed(2)} in ${worlds[i]}` })
    }
  }
  return { errors, warnings }
}

/** List level files under the given paths. */
export function findLevelFiles(paths) {
  const out = []
  const walk = (p) => {
    const st = fs.statSync(p)
    if (st.isDirectory()) for (const f of fs.readdirSync(p).sort()) walk(path.join(p, f))
    else if (p.endsWith('.json')) out.push(p)
  }
  for (const p of paths) if (fs.existsSync(p)) walk(p)
  return out
}

/**
 * Validate files. Returns all problems; does not print.
 * @param {string[]} files
 * @param {{ release?: boolean, checkFileNames?: boolean }} [opts]
 */
export function validateFiles(files, opts = {}) {
  const errors = []; const warnings = []; const good = []
  for (const file of files) {
    let level
    try { level = JSON.parse(fs.readFileSync(file, 'utf8')) } catch (e) {
      errors.push({ code: 'json', level: path.basename(file), message: `cannot read JSON: ${e.message}` }); continue
    }
    const r = validateLevel(level, { file: opts.checkFileNames === false ? undefined : file, release: opts.release })
    errors.push(...r.errors); warnings.push(...r.warnings)
    if (!r.errors.some((e) => e.code === 'schema')) good.push(Object.assign(level, { __file: file }))
  }
  const set = validateSet(good)
  errors.push(...set.errors); warnings.push(...set.warnings)
  for (const l of good) delete l.__file
  return { errors, warnings, count: files.length }
}

/**
 * Problems with the paths themselves: a path that does not exist is an error (a typo in a CI path
 * must not let content pass), and so is finding no level at all in release mode.
 * @param {string[]} paths  Paths given on the command line (empty: the default folder).
 * @param {number} found    Level files found.
 * @param {boolean} release
 */
export function pathProblems(paths, found, release) {
  const errors = []; const warnings = []
  for (const p of paths) if (!fs.existsSync(p)) errors.push({ code: 'path', level: p, message: 'path does not exist' })
  if (found === 0) {
    if (release) errors.push({ code: 'path', level: '-', message: 'no level files found; release mode needs content' })
    else warnings.push({ code: 'path', level: '-', message: 'no level files found' })
  }
  return { errors, warnings }
}

function main(argv) {
  const release = argv.includes('--release')
  const json = argv.includes('--json')
  const paths = argv.filter((a) => !a.startsWith('--'))
  const files = findLevelFiles(paths.length ? paths : [path.join(repoRoot, 'content', 'worlds')])
  const result = validateFiles(files, { release })
  const pp = pathProblems(paths, files.length, release)
  const errors = [...pp.errors, ...result.errors]
  const warnings = [...pp.warnings, ...result.warnings]
  const count = result.count
  if (json) console.log(JSON.stringify({ count, errors, warnings }, null, 2))
  else {
    for (const w of warnings) console.log(`warning ${w.level} [${w.code}] ${w.message}`)
    for (const e of errors) console.log(`error   ${e.level} [${e.code}] ${e.message}`)
    console.log(`${count} level file(s) checked: ${errors.length} error(s), ${warnings.length} warning(s)${release ? ' (release mode)' : ''}`)
  }
  return errors.length ? 1 : 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2))
}
