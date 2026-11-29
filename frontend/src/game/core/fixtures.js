// Test fixture: a small valid level (the example in architecture.md plus one more crossing).
//
//   col: 0 1 2 3 4 5
//   r0 :           t
//   r1 : b r i d g e      "bridge" across, crosses "tea" at (1,5) and "boat" at (1,0)
//   r2 : o         a
//   r3 : a
//   r4 : t

/** @returns {import('./types.js').Level} */
export function sampleLevel() {
  return {
    id: 'w1-l03',
    world: 'w1',
    order: 3,
    cefr: 'A1',
    title: 'Morning at the Lantern Bridge',
    hints: 3,
    grid: { cols: 9, rows: 7 },
    sentences: [
      { id: 's1', text: 'I drink {b1} with my breakfast.', bridge: 'stone-arch' },
      { id: 's2', text: 'The {b2} is very long and old.', bridge: 'stone-arch' },
      { id: 's3', text: 'We cross the river by {b3}.', bridge: 'stone-arch' },
    ],
    blanks: [
      { id: 'b1', answer: 'tea', dir: 'down', row: 0, col: 5, options: ['tea', 'tie', 'toy'],
        explain: { tie: 'A tie is clothes for your neck. You cannot drink it.', toy: 'A toy is for play. You cannot drink it.' } },
      { id: 'b2', answer: 'bridge', dir: 'across', row: 1, col: 0, options: ['bridge', 'bright', 'broken'],
        explain: { bright: 'Bright is an adjective. Here we need a noun.', broken: 'Broken is an adjective. Here we need a noun.' } },
      { id: 'b3', answer: 'boat', dir: 'down', row: 1, col: 0, options: ['boat', 'coat', 'goat', 'moat'],
        explain: { coat: 'A coat is clothes.', goat: 'A goat is an animal.', moat: 'A moat is water around a castle.' } },
    ],
    fact: { text: 'Some old bridges have lanterns.', source: 'World bible, w1', status: 'unverified' },
    review: { status: 'draft', editor: null, date: null },
  }
}
