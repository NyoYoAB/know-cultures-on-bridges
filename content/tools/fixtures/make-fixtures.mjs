// Regenerates the validator fixtures from one valid level. Run: node content/tools/fixtures/make-fixtures.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { sampleLevel } from '../../../frontend/src/game/core/fixtures.js'

const dir = path.dirname(fileURLToPath(import.meta.url))
const base = () => ({ ...sampleLevel(), id: 'w1-l04', order: 4 })
const write = (rel, level) => {
  const f = path.join(dir, rel)
  fs.mkdirSync(path.dirname(f), { recursive: true })
  fs.writeFileSync(f, JSON.stringify(level, null, 2) + '\n')
}
const blank = (l, id, patch) => { l.blanks = l.blanks.map((b) => (b.id === id ? { ...b, ...patch } : b)); return l }

write('valid/w1-l04.json', base())
write('valid/w1-l01.json', { ...blank(base(), 'b3', { row: 3, col: 3 }), id: 'w1-l01', order: 1 }) // tutorial: one crossing, one unlinked blank
write('invalid/tutorial-no-crossing.json', { ...blank(blank(base(), 'b1', { col: 8 }), 'b3', { row: 3, col: 3 }), id: 'w1-l01', order: 1 }) // every level needs a crossing
write('invalid/schema.json', { ...base(), hints: 'three' })
write('invalid/id.json', { ...base(), id: 'w1-l09' })
write('invalid/answer.json', blank(base(), 'b1', { options: ['tie', 'toy', 'ten'], explain: { tie: 'x x x', toy: 'x x x', ten: 'x x x' } }))
write('invalid/distractor-length.json', blank(base(), 'b1', { options: ['tea', 'tie', 'tree'], explain: { tie: 'x x x', tree: 'x x x' } }))
write('invalid/explain.json', blank(base(), 'b1', { explain: { tie: 'A tie is clothes.' } }))
write('invalid/grid.json', { ...base(), grid: { cols: 5, rows: 7 } })
write('invalid/crossing-letter.json', blank(base(), 'b1', { col: 4 }))
write('invalid/grid-touch.json', (() => { const l = base(); l.sentences.push({ id: 's4', text: 'A {b4} is in the water.', bridge: 'stone-arch' }); l.blanks.push({ id: 'b4', answer: 'fish', dir: 'across', row: 2, col: 1, options: ['fish', 'dish', 'wish'], explain: { dish: 'x x x', wish: 'x x x' } }); return l })())
write('invalid/crossing.json', blank(base(), 'b1', { col: 8 }))
write('invalid/bridge.json', (() => { const l = base(); l.sentences[0] = { ...l.sentences[0], bridge: 'golden-gate' }; return l })()) // unknown bridge id
write('invalid/answer-leak.json', (() => { const l = base(); l.sentences[2] = { ...l.sentences[2], text: 'We cross the old bridge by {b3}.' }; return l })()) // b2 answer in s3
write('invalid/distractor-crossing.json', blank(base(), 'b1', { options: ['tea', 'tee', 'toy'], explain: { tee: 'A tee is for golf.', toy: 'A toy is for play.' } }))
write('invalid/cefr.json', { ...base(), cefr: 'B2' })
write('invalid/review/w1-l04.json', base()) // fails only with --release
write('invalid/difficulty/w1-l04.json', { ...base(), grid: { cols: 12, rows: 12 } })
write('invalid/difficulty/w2-l01.json', { ...base(), id: 'w2-l01', world: 'w2', order: 1, grid: { cols: 9, rows: 7 } })
console.log('fixtures written')
