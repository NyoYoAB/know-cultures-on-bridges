// Pure level session: answers, hints and completion (FR-02, FR-04 to FR-07, FR-16).
// Every function returns a new session; the input is never changed. The session is plain JSON,
// so the app can save it after each answer and resume it later with the same seed.
import { buildGrid, crossingsOf, knownLetters } from './grid.js'
import { createRandom, hashString } from './random.js'
import { starsFor } from './stars.js'

/** @typedef {import('./types.js').Level} Level */

/**
 * @typedef {object} Session
 * @property {string} levelId
 * @property {number} seed
 * @property {Record<string, string>} filled     blankId -> correct word
 * @property {Record<string, string[]>} tried    blankId -> wrong words already chosen
 * @property {Record<string, string[]>} removed  blankId -> wrong words removed by hints
 * @property {Record<string, number[]>} revealed blankId -> letter indexes revealed by hints
 * @property {number} mistakes
 * @property {number} hintsUsed
 * @property {boolean} complete
 */

/**
 * @param {Level} level
 * @param {number} seed
 * @returns {Session}
 */
export function createSession(level, seed) {
  return { levelId: level.id, seed: seed >>> 0, filled: {}, tried: {}, removed: {}, revealed: {}, mistakes: 0, hintsUsed: 0, complete: false }
}

/** @param {Level} level @param {string} blankId */
function getBlank(level, blankId) {
  const blank = level.blanks.find((b) => b.id === blankId)
  if (!blank) throw new Error(`unknown blank ${blankId}`)
  return blank
}

/** @param {Session} s @param {Level} level */
function checkLevel(s, level) {
  if (s.levelId !== level.id) throw new Error(`session is for ${s.levelId}, not ${level.id}`)
}

/**
 * @typedef {object} AnswerResult
 * @property {'correct' | 'wrong' | 'ignored'} outcome  "ignored": blank already filled, word already tried, or not an option.
 * @property {string | null} explanation               Explanation of a wrong word.
 * @property {{ blankId: string, index: number, letter: string }[]} newlyKnown  Letters that now show in crossing blanks.
 * @property {boolean} complete
 * @property {1 | 2 | 3 | null} stars                   Set when this answer completed the level.
 */

/**
 * Check a chosen word for a blank.
 * @param {Session} session
 * @param {Level} level
 * @param {string} blankId
 * @param {string} word
 * @returns {{ session: Session, result: AnswerResult }}
 */
export function answer(session, level, blankId, word) {
  checkLevel(session, level)
  const blank = getBlank(level, blankId)
  const tried = session.tried[blankId] ?? []
  const removed = session.removed[blankId] ?? []
  /** @type {AnswerResult} */
  const ignored = { outcome: 'ignored', explanation: null, newlyKnown: [], complete: session.complete, stars: null }
  if (session.complete || session.filled[blankId] || !blank.options.includes(word) || tried.includes(word) || removed.includes(word)) {
    return { session, result: ignored }
  }
  if (word !== blank.answer) {
    const next = { ...session, tried: { ...session.tried, [blankId]: [...tried, word] }, mistakes: session.mistakes + 1 }
    return { session: next, result: { outcome: 'wrong', explanation: blank.explain?.[word] ?? null, newlyKnown: [], complete: false, stars: null } }
  }
  const filled = { ...session.filled, [blankId]: word }
  const { crossings } = buildGrid(level)
  const newlyKnown = crossingsOf(crossings, blankId)
    .filter((x) => !session.filled[x.otherId])
    .map((x) => ({ blankId: x.otherId, index: x.otherIndex, letter: word[x.index] }))
  const complete = level.blanks.every((b) => filled[b.id])
  const next = { ...session, filled, complete }
  return { session: next, result: { outcome: 'correct', explanation: null, newlyKnown, complete, stars: complete ? starsFor(next.mistakes, next.hintsUsed) : null } }
}

/** @param {Level} level @param {Session} session */
export function hintsLeft(level, session) {
  return Math.max(0, level.hints - session.hintsUsed)
}

/**
 * @typedef {{ ok: true, kind: 'remove-option', option: string } | { ok: true, kind: 'reveal-letter', index: number, letter: string }
 *   | { ok: false, reason: 'no-hints' | 'blank-filled' | 'nothing-to-give' | 'complete' }} HintResult
 */

/**
 * Use a hint on a blank (FR-07). The first hint on a blank removes one wrong option that the
 * player has not tried. Later hints, or when no such option is left, reveal the first letter that
 * the player does not know yet. A hint that gives nothing does not count.
 * @param {Session} session
 * @param {Level} level
 * @param {string} blankId
 * @returns {{ session: Session, result: HintResult }}
 */
export function applyHint(session, level, blankId) {
  checkLevel(session, level)
  const blank = getBlank(level, blankId)
  if (session.complete) return { session, result: { ok: false, reason: 'complete' } }
  if (session.filled[blankId]) return { session, result: { ok: false, reason: 'blank-filled' } }
  if (hintsLeft(level, session) === 0) return { session, result: { ok: false, reason: 'no-hints' } }

  const removed = session.removed[blankId] ?? []
  const tried = session.tried[blankId] ?? []
  const candidates = blank.options.filter((o) => o !== blank.answer && !removed.includes(o) && !tried.includes(o))
  if (removed.length === 0 && candidates.length > 0) {
    const random = createRandom((session.seed ^ hashString(`hint:${blankId}`)) >>> 0)
    const option = candidates[Math.floor(random() * candidates.length)]
    const next = { ...session, removed: { ...session.removed, [blankId]: [...removed, option] }, hintsUsed: session.hintsUsed + 1 }
    return { session: next, result: { ok: true, kind: 'remove-option', option } }
  }

  const { crossings } = buildGrid(level)
  const known = knownLetters(level, crossings, blankId, session.filled)
  const revealed = session.revealed[blankId] ?? []
  const index = known.findIndex((l, i) => l === null && !revealed.includes(i))
  if (index < 0) return { session, result: { ok: false, reason: 'nothing-to-give' } }
  const next = { ...session, revealed: { ...session.revealed, [blankId]: [...revealed, index] }, hintsUsed: session.hintsUsed + 1 }
  return { session: next, result: { ok: true, kind: 'reveal-letter', index, letter: blank.answer[index] } }
}

/**
 * Letters to show in a blank: from filled crossings and from hints. null means "not known".
 * @param {Session} session
 * @param {Level} level
 * @param {string} blankId
 * @returns {(string | null)[]}
 */
export function visibleLetters(session, level, blankId) {
  const blank = getBlank(level, blankId)
  if (session.filled[blankId]) return blank.answer.split('')
  const { crossings } = buildGrid(level)
  const letters = knownLetters(level, crossings, blankId, session.filled)
  for (const i of session.revealed[blankId] ?? []) letters[i] = blank.answer[i]
  return letters
}

/**
 * True when a word is visibly inconsistent with the letters the player can see (FR-02).
 * The UI can use it to mark such a word; it does not remove it.
 * @param {Session} session
 * @param {Level} level
 * @param {string} blankId
 * @param {string} word
 */
export function conflictsWithVisible(session, level, blankId, word) {
  const letters = visibleLetters(session, level, blankId)
  if (word.length !== letters.length) return true
  return letters.some((l, i) => l !== null && l !== word[i])
}

/**
 * The first blank in reading order (sentence order, then marker order) that is not filled.
 * The character walks to it (architecture: "Blank state machine").
 * @param {Session} session
 * @param {Level} level
 * @returns {string | null}
 */
export function nextOpenBlank(session, level) {
  for (const id of readingOrder(level)) if (!session.filled[id]) return id
  return null
}

/**
 * Blank IDs in reading order, from the {bN} markers in the sentences.
 * @param {Pick<Level, 'sentences'>} level
 */
export function readingOrder(level) {
  const out = []
  for (const s of level.sentences) for (const m of s.text.matchAll(/\{(b\d+)\}/g)) out.push(m[1])
  return out
}
