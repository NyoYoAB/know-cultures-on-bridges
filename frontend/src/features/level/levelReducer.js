// Level state machine (architecture: "Play loop" and "Blank state machine").
// Pure: every rule comes from the game core. The reducer only holds what the screen needs:
// the session, the selected blank, the last feedback and an event for sound and scene effects.
import { answer, applyHint, createSession, nextOpenBlank } from '../../game/core/index.js'

/**
 * @typedef {object} LevelState
 * @property {import('../../game/core/session.js').Session} session
 * @property {string | null} selected      Selected blank ID.
 * @property {{ kind: 'correct' | 'wrong' | 'hint' | 'no-hints' | 'none-to-give', text?: string } | null} feedback
 * @property {{ id: number, type: string, [k: string]: any } | null} event  For audio and scene. `id` grows with each event.
 * @property {number | null} stars         Set when the level is complete.
 * @property {boolean} justCompleted       True only for the answer that finished the level.
 */

/** @returns {LevelState} */
export function initLevelState(level, session) {
  return {
    session,
    selected: nextOpenBlank(session, level),
    feedback: null,
    event: null,
    stars: null,
    justCompleted: false,
  }
}

const emit = (state, type, extra = {}) => ({ id: (state.event?.id ?? 0) + 1, type, ...extra })

/**
 * @param {LevelState} state
 * @param {{ level: object } & (
 *   | { type: 'select', blankId: string }
 *   | { type: 'choose', word: string }
 *   | { type: 'hint' }
 *   | { type: 'load', session: object }
 *   | { type: 'restart', seed: number })} action
 */
export function levelReducer(state, action) {
  const { level } = action
  const { session } = state
  switch (action.type) {
    case 'select': {
      if (session.complete || session.filled[action.blankId]) return state
      return { ...state, selected: action.blankId, feedback: null }
    }
    case 'choose': {
      if (!state.selected) return state
      const blankId = state.selected
      const { session: next, result } = answer(session, level, blankId, action.word)
      if (result.outcome === 'ignored') return state
      if (result.outcome === 'wrong') {
        return {
          ...state,
          session: next,
          feedback: { kind: 'wrong', text: result.explanation ?? undefined },
          event: emit(state, 'wrong', { blankId, word: action.word }),
        }
      }
      const done = result.complete
      return {
        ...state,
        session: next,
        selected: done ? null : nextOpenBlank(next, level),
        feedback: { kind: 'correct' },
        stars: done ? result.stars : null,
        justCompleted: done,
        event: emit(state, done ? 'complete' : 'correct', { blankId, newlyKnown: result.newlyKnown, stars: result.stars }),
      }
    }
    case 'hint': {
      if (!state.selected) return state
      const blankId = state.selected
      const { session: next, result } = applyHint(session, level, blankId)
      if (!result.ok) {
        const kind = result.reason === 'no-hints' ? 'no-hints' : 'none-to-give'
        return { ...state, feedback: { kind } }
      }
      return { ...state, session: next, feedback: { kind: 'hint' }, event: emit(state, 'hint', { blankId, hint: result }) }
    }
    case 'load':
      return { ...initLevelState(level, action.session), event: emit(state, 'load') }
    case 'restart':
      return { ...initLevelState(level, createSession(level, action.seed)), event: emit(state, 'restart') }
    default:
      return state
  }
}
