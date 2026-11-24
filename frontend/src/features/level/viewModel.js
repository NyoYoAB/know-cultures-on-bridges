// Pure view model: turns the level and the session into the props of the puzzle components (S-21).
import { buildGrid, choicesFor, conflictsWithVisible, crossingsOf, engineBridgeType, hintsLeft, readingOrder, visibleLetters } from '../../game/core/index.js'

/** @typedef {import('../../game/core/types.js').Level} Level */

/** Props for each blank (BlankButton): number, length, known letters, crossing slots, status. */
export function blankViews(level, session) {
  const order = readingOrder(level)
  const number = new Map(order.map((id, i) => [id, i + 1]))
  const { crossings } = buildGrid(level)
  return level.blanks.map((b) => {
    const links = crossingsOf(crossings, b.id)
    const filledWord = session.filled[b.id] ?? null
    const hinted = (session.removed[b.id]?.length ?? 0) > 0 || (session.revealed[b.id]?.length ?? 0) > 0
    const status = filledWord ? 'filled' : (session.tried[b.id]?.length ?? 0) > 0 ? 'wrong' : hinted ? 'hinted' : 'empty'
    return {
      id: b.id,
      n: number.get(b.id),
      of: order.length,
      length: b.answer.length,
      letters: visibleLetters(session, level, b.id).map((l) => l ?? ''),
      crossings: links.map((x) => x.index),
      crossesWith: links.map((x) => number.get(x.otherId)).sort((a, c) => a - c),
      filledWord,
      status,
    }
  })
}

/** Props for the crossing map (CrossingMap): one cell per letter position, with letters the player knows. */
export function mapView(level, session) {
  const { cells } = buildGrid(level)
  const letters = new Map(level.blanks.map((b) => [b.id, visibleLetters(session, level, b.id)]))
  const out = []
  for (const cell of cells.values()) {
    const known = cell.refs.map((r) => letters.get(r.blankId)[r.index]).find(Boolean) ?? ''
    out.push({ row: cell.row, col: cell.col, letter: known, crossing: cell.refs.length > 1, blankIds: cell.refs.map((r) => r.blankId) })
  }
  return { rows: level.grid.rows, cols: level.grid.cols, cells: out }
}

/** Props for the choice tray of the selected blank (ChoiceTray). */
export function trayView(level, session, blankId, lastWord, lastResult) {
  const blank = level.blanks.find((b) => b.id === blankId)
  if (!blank) return null
  const options = choicesFor(blank, session.seed)
  return {
    options,
    // Words already tried (except the last one, which shows as "wrong" in place) are struck out.
    tried: (session.tried[blankId] ?? []).filter((w) => w !== lastWord),
    removed: session.removed[blankId] ?? [],
    conflicts: options.filter((w) => conflictsWithVisible(session, level, blankId, w)),
    value: lastWord ?? null,
    result: lastWord ? lastResult : null,
  }
}

/** Sentence that holds a blank, or the first sentence. */
export function sentenceOf(level, blankId) {
  return level.sentences.find((s) => s.text.includes(`{${blankId}}`)) ?? level.sentences[0]
}

/** Is this blank one of the planks of the sentence on the bridge? The scene knows only the planks of the bridge it shows. */
export const isOnSentence = (level, blankId, sentenceId) => Boolean(blankId) && sentenceOf(level, blankId).id === sentenceId

/** Blanks of one sentence that are already filled: the planks to light when that sentence's bridge is shown. */
export function filledOnSentence(level, session, sentenceId) {
  return Object.keys(session.filled).filter((id) => isOnSentence(level, id, sentenceId))
}

/** Does the player see the drawbridge move for this sentence? It opens and closes when every blank of the sentence is filled. */
export function drawbridgeDone(level, session, sentenceId) {
  const s = level.sentences.find((x) => x.id === sentenceId)
  if (s?.bridge !== 'drawbridge') return false
  const ids = [...s.text.matchAll(/\{(b\d+)\}/g)].map((m) => m[1])
  return ids.length > 0 && ids.every((id) => session.filled[id])
}

/** Bridge spec for one sentence: one sentence slot, then one plank slot per blank in reading order. */
export function bridgeSpec(sentence) {
  const ids = [...sentence.text.matchAll(/\{(b\d+)\}/g)].map((m) => m[1])
  return {
    // Content uses the bridge ids of the world bible; the scene engine draws six types.
    type: engineBridgeType(sentence.bridge),
    slots: [{ id: sentence.id, kind: 'sentence', weight: 3 }, ...ids.map((id) => ({ id, kind: 'blank', weight: 1 }))],
  }
}

export const blanksLeft = (level, session) => level.blanks.filter((b) => !session.filled[b.id]).length
export const hintsRemaining = hintsLeft
