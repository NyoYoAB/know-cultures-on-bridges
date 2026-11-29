// Tests for the layout helper and the review pack (S-06).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { layoutLevel, renderGrid } from './layout.mjs'
import { reviewPack } from './review-pack.mjs'
import { validateLevel } from './validate.mjs'

const fx = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures')
const load = (rel) => JSON.parse(fs.readFileSync(path.join(fx, rel), 'utf8'))
/** A draft: the valid level without coordinates or grid. */
const draft = (level) => ({ ...level, grid: { cols: 3, rows: 3 }, blanks: level.blanks.map((b) => ({ ...b, row: 0, col: 0, dir: 'across' })) })

test('places a draft level into a valid, compact grid in under 2 seconds', () => {
  const started = Date.now()
  const { level, problems } = layoutLevel(draft(load('valid/w1-l04.json')))
  assert.deepEqual(problems, [])
  assert.ok(Date.now() - started < 2000)
  assert.deepEqual(validateLevel(level).errors, [])
  assert.ok(level.grid.cols * level.grid.rows <= 6 * 6, `grid ${level.grid.cols}x${level.grid.rows} is not compact`)
})

test('a larger draft with 7 blanks is placed in under 2 seconds', () => {
  const words = ['bridge', 'river', 'market', 'lantern', 'garden', 'travel', 'stone']
  const base = load('valid/w1-l04.json')
  const lvl = {
    ...base, id: 'w2-l05', world: 'w2', order: 5, cefr: 'A2',
    sentences: words.map((w, i) => ({ id: `s${i + 1}`, text: `Here is the {b${i + 1}} today.`, bridge: 'stone-arch' })),
    blanks: words.map((w, i) => {
      const wrong = [w.split('').reverse().join(''), w.replace(/./g, 'z')]
      return { id: `b${i + 1}`, answer: w, dir: 'across', row: 0, col: 0, options: [w, ...wrong], explain: Object.fromEntries(wrong.map((x) => [x, 'Not a word here.'])) }
    }),
  }
  const started = Date.now()
  const { level, problems } = layoutLevel(lvl)
  assert.ok(Date.now() - started < 2000, `took ${Date.now() - started} ms`)
  assert.deepEqual(problems, [])
  assert.deepEqual(validateLevel(level).errors, [])
})

test('explains why no placement exists when words share no letters', () => {
  const base = load('valid/w1-l04.json')
  const lvl = draft({ ...base, blanks: [
    { ...base.blanks[0], answer: 'cup', options: ['cup', 'cap', 'cop'], explain: { cap: 'x x x', cop: 'x x x' } },
    { ...base.blanks[1], answer: 'dorset', options: ['dorset', 'xorset', 'yorset'], explain: { xorset: 'x x x', yorset: 'x x x' } },
    { ...base.blanks[2], answer: 'gift', options: ['gift', 'lift', 'rift'], explain: { lift: 'x x x', rift: 'x x x' } },
  ] })
  const { problems } = layoutLevel(lvl)
  assert.match(problems[0], /no placement/)
  // one hint line per blank: where it can cross
  assert.equal(problems.length, 1 + 3)
  assert.ok(problems.some((p) => /"gift" can cross only at/.test(p)))
})

test('tutorial: links the blanks that can cross and puts the others on their own rows', () => {
  const base = load('valid/w1-l01.json')
  const lvl = draft({ ...base, blanks: base.blanks.map((b, i) => (i === 2 ? { ...b, answer: 'cup', options: ['cup', 'cap', 'cop'], explain: { cap: 'x x x', cop: 'x x x' } } : b)) })
  const { level, problems } = layoutLevel(lvl)
  assert.deepEqual(problems, [])
  assert.deepEqual(validateLevel(level).errors, [])
  const cup = level.blanks.find((b) => b.answer === 'cup')
  const others = level.blanks.filter((b) => b.answer !== 'cup')
  assert.ok(others.every((b) => cup.row > (b.dir === 'down' ? b.row + b.answer.length - 1 : b.row)), 'the unlinked blank is below the group')
})

test('tutorial: reports FR-01 when no two blanks can cross', () => {
  const base = load('valid/w1-l01.json')
  const lvl = draft({ ...base, blanks: base.blanks.map((b, i) => (i === 0 ? { ...b, answer: 'cup', options: ['cup', 'cap', 'cop'], explain: { cap: 'x x x', cop: 'x x x' } } : i === 2 ? { ...b, answer: 'sofa', options: ['sofa', 'soft', 'sora'], explain: { soft: 'x x x', sora: 'x x x' } } : b)) })
  const { problems } = layoutLevel(lvl)
  assert.match(problems[0], /at least one crossing/)
})

test('reports content errors instead of a layout failure', () => {
  const base = load('valid/w1-l04.json')
  const lvl = draft({ ...base, blanks: base.blanks.map((b, i) => (i === 0 ? { ...b, explain: {} } : b)) })
  const { problems } = layoutLevel(lvl)
  assert.ok(problems.some((p) => p.startsWith('[explain]')))
})

test('renders the grid and builds a review pack with every part the user must check', () => {
  const level = load('valid/w1-l04.json')
  assert.match(renderGrid(level), /B R I D G E/)
  const md = reviewPack('w1', [level], { errors: [] })
  for (const part of ['# Review pack: world w1', '**tea** (b1)', '*tie*:', 'Fact:', 'Source:', '- [ ] Approve w1-l04', 'CEFR A1']) {
    assert.ok(md.includes(part), `missing: ${part}`)
  }
  const withErr = reviewPack('w1', [level], { errors: [{ level: 'w1-l04', code: 'grid', message: 'bad' }] })
  assert.match(withErr, /Validator errors/)
})

test('finds a layout when the first long word shares no letter with the next one', () => {
  // Regression: "pink" is placed first and "tree" cannot cross it, but pink-ten-tree-sea is a valid chain.
  const base = load('valid/w1-l04.json')
  const mk = (id, answer, options) => ({ id, answer, dir: 'across', row: 0, col: 0, options,
    explain: Object.fromEntries(options.filter((o) => o !== answer).map((o) => [o, 'Not right here.'])) })
  const lvl = { ...base, grid: { cols: 3, rows: 3 },
    sentences: [1, 2, 3, 4].map((i) => ({ id: `s${i}`, text: `Look at the {b${i}} now.`, bridge: 'stone-arch' })),
    blanks: [mk('b1', 'pink', ['pink', 'jump', 'sofa']), mk('b2', 'tree', ['tree', 'soup', 'jump']),
      mk('b3', 'ten', ['ten', 'cat', 'big']), mk('b4', 'sea', ['sea', 'run', 'eat'])] }
  const { level, problems } = layoutLevel(lvl)
  assert.deepEqual(problems, [])
  assert.deepEqual(validateLevel(level).errors, [])
})
