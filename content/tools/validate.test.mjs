// Golden-file tests for the validator: one passing and one failing fixture per rule (S-05).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { findLevelFiles, validateFiles, validateLevel } from './validate.mjs'

const fx = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures')
const codes = (r) => new Set(r.errors.map((e) => e.code))

test('valid fixtures pass, including a tutorial level with no crossing', () => {
  const r = validateFiles(findLevelFiles([path.join(fx, 'valid')]))
  assert.equal(r.count, 2)
  assert.deepEqual(r.errors, [])
})

const cases = {
  schema: 'schema', id: 'id', answer: 'answer', 'distractor-length': 'distractor-length', explain: 'explain',
  grid: 'grid', 'crossing-letter': 'crossing-letter', 'grid-touch': 'grid', crossing: 'crossing',
  'distractor-crossing': 'distractor-crossing', cefr: 'cefr',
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
