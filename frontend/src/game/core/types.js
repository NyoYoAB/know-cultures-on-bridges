// Shared JSDoc types for the game core. No runtime code.
// The JSON Schema in content/schema/level.schema.json describes the same shape.

/**
 * @typedef {'across' | 'down'} Direction
 *
 * @typedef {object} Blank
 * @property {string} id            Blank ID, for example "b1".
 * @property {string} answer        Correct word, lower-case a-z.
 * @property {Direction} dir        Direction in the crossing grid.
 * @property {number} row           Row of the first letter (0-based).
 * @property {number} col           Column of the first letter (0-based).
 * @property {string[]} options     3 or 4 words; exactly one is the answer.
 * @property {Record<string, string>} explain  Short explanation per wrong option.
 *
 * @typedef {object} Sentence
 * @property {string} id            Sentence ID, for example "s1".
 * @property {string} text          Text with blank markers, for example "I drink {b1} today."
 * @property {string} bridge        Bridge type from the world bible.
 *
 * @typedef {object} Level
 * @property {string} id            Stable level ID, for example "w1-l03".
 * @property {string} world         World ID, for example "w1".
 * @property {number} order         Position in the world (1 to 10).
 * @property {'A1'|'A2'|'B1'|'B2'} cefr
 * @property {string} title
 * @property {number} hints         Hints allowed in this level.
 * @property {{ cols: number, rows: number }} grid
 * @property {Sentence[]} sentences
 * @property {Blank[]} blanks
 * @property {{ text: string, source: string, status: 'verified' | 'unverified', url?: string, quote?: string, checked?: string }} fact
 * @property {{ status: 'draft'|'approved', editor: string|null, date: string|null }} review
 *
 * @typedef {object} CellRef
 * @property {string} blankId
 * @property {number} index         Letter index inside the blank.
 *
 * @typedef {object} Cell
 * @property {number} row
 * @property {number} col
 * @property {CellRef[]} refs       Blanks that use this cell (2 when it is a crossing).
 *
 * @typedef {object} Crossing
 * @property {number} row
 * @property {number} col
 * @property {CellRef} a
 * @property {CellRef} b
 */

export {}
