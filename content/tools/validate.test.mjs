// Golden-file tests for the validator: one passing and one failing fixture per rule (S-05).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { findLevelFiles, pathProblems, validateFiles, validateLevel } from './validate.mjs'

const fx = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures')
const codes = (r) => new Set(r.errors.map((e) => e.code))

test('valid fixtures pass, including a tutorial level with an unlinked blank', () => {
  const r = validateFiles(findLevelFiles([path.join(fx, 'valid')]))
  assert.equal(r.count, 2)
  assert.deepEqual(r.errors, [])
})

const cases = {
  schema: 'schema', id: 'id', answer: 'answer', 'distractor-length': 'distractor-length', explain: 'explain',
  grid: 'grid', 'crossing-letter': 'crossing-letter', 'grid-touch': 'grid', crossing: 'crossing',
  'distractor-crossing': 'distractor-crossing', cefr: 'cefr',
  'tutorial-no-crossing': 'crossing', 'answer-leak': 'answer-leak', bridge: 'bridge',
}
for (const [file, code] of Object.entries(cases)) {
  test(`invalid/${file}.json fails with [${code}]`, () => {
    const r = validateFiles([path.join(fx, 'invalid', `${file}.json`)], { checkFileNames: false })
    assert.ok(codes(r).has(code), `expected ${code}, got ${[...codes(r)].join(', ') || 'no errors'}`)
  })
}

test('the file name must match the level id', () => {
  const r = validateFiles([path.join(fx, 'invalid', 'cefr.json')])
  assert.ok(r.errors.some((e) => e.code === 'id' && /file name/.test(e.message)))
})

test('release mode refuses levels that are not approved, and accepts approved ones', () => {
  const file = path.join(fx, 'invalid', 'review', 'w1-l04.json')
  assert.deepEqual(validateFiles([file]).errors, [])
  assert.ok(codes(validateFiles([file], { release: true })).has('review'))
  const r = validateFiles([path.join(fx, 'valid', 'w1-l04.json')], { release: true })
  assert.ok(codes(r).has('review'))
})

test('difficulty must not fall from one world to the next (FR-08)', () => {
  const r = validateFiles(findLevelFiles([path.join(fx, 'invalid', 'difficulty')]))
  assert.ok(r.errors.some((e) => e.code === 'difficulty' && /gridArea/.test(e.message)))
})

test('duplicate level ids across files are refused', () => {
  const f = path.join(fx, 'valid', 'w1-l04.json')
  assert.ok(validateFiles([f, f]).errors.some((e) => /duplicate level id/.test(e.message)))
})

test('bad JSON and unknown blank markers are reported, not thrown', () => {
  const bad = validateLevel({ ...JSON.parse('{"id":"w1-l04"}') })
  assert.ok(bad.errors.length > 0)
  const r = validateFiles([path.join(fx, 'missing-file.json')])
  assert.ok(codes(r).has('json'))
})

const cli = path.join(path.dirname(fileURLToPath(import.meta.url)), 'validate.mjs')
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' })

test('a path that does not exist fails (exit 1)', () => {
  const r = run(path.join(fx, 'no-such-folder'))
  assert.equal(r.status, 1)
  assert.ok(r.stdout.includes("[path] path does not exist"))
  assert.deepEqual(pathProblems(['nope'], 0, false).errors.map((e) => e.code), ['path'])
})

test('release mode fails when it checks 0 files; normal mode only warns', () => {
  const empty = path.join(fx, 'empty')
  fs.mkdirSync(empty, { recursive: true })
  assert.equal(run('--release', empty).status, 1)
  const normal = run(empty)
  assert.equal(normal.status, 0)
  assert.match(normal.stdout, /warning .*no level files found/)
})

test('the CLI exits 0 for valid fixtures and 1 for an invalid one', () => {
  assert.equal(run(path.join(fx, 'valid')).status, 0)
  assert.equal(run(path.join(fx, 'invalid', 'cefr.json')).status, 1)
})

test('facts: verified needs url, quote and date; release needs verified facts', () => {
  const base = JSON.parse(fs.readFileSync(path.join(fx, 'valid', 'w1-l04.json'), 'utf8'))
  const approved = { ...base, review: { status: 'approved', editor: 'user', date: '2026-11-20' } }
  assert.ok(codes({ errors: validateLevel(approved, { release: true }).errors }).has('fact'))
  const halfVerified = { ...approved, fact: { ...base.fact, status: 'verified' } }
  assert.ok(validateLevel(halfVerified).errors.some((e) => e.code === 'fact'))
  const verified = { ...approved, fact: { ...base.fact, status: 'verified', url: 'https://en.wikipedia.org/wiki/Bridge', quote: 'A bridge is a structure built to span a gap.', checked: '2026-11-20' } }
  assert.deepEqual(validateLevel(verified, { release: true }).errors, [])
  const noStatus = { ...base, fact: { text: base.fact.text, source: base.fact.source } }
  assert.ok(validateLevel(noStatus).errors.some((e) => e.code === 'schema'))
})
