// Tutorial steps (FR-12): select a blank, choose a word, see the crossing, know the hint.
// Pure state machine. The level page sends actions; the callout shows the current step.
// Steps move forward only. A wrong answer keeps the "choose" step, so the player can try again.

export const STEPS = ['select', 'choose', 'cross', 'hint']

export const initialTutorial = { step: 'select', finished: false }

/**
 * @param {{ step: string | null, finished: boolean }} state
 * @param {{ type: 'selected' } | { type: 'answered', outcome: 'correct' | 'wrong' } | { type: 'next' } | { type: 'skip' }} action
 */
export function tutorialReducer(state, action) {
  if (state.finished) return state
  switch (action.type) {
    case 'selected':
      return state.step === 'select' ? { ...state, step: 'choose' } : state
    case 'answered':
      // A right answer shows the crossing step. If the player skipped the select step, we start from here.
      if (action.outcome === 'correct' && (state.step === 'choose' || state.step === 'select')) return { ...state, step: 'cross' }
      return state
    case 'next': {
      const i = STEPS.indexOf(state.step)
      // "Got it" on the last step ends the tutorial. The early steps wait for the player to act.
      if (state.step === 'cross') return { ...state, step: 'hint' }
      if (i === STEPS.length - 1) return { step: null, finished: true }
      return state
    }
    case 'skip':
      return { step: null, finished: true }
    default:
      return state
  }
}

/** Does this step end with a "Got it" button (instead of a player action)? */
export const needsConfirm = (step) => step === 'cross' || step === 'hint'

/** The element each step points at (data-testid), for the highlight and for focus. */
export const TARGETS = { select: 'blank-1', choose: 'choice-1', cross: 'crossing-map', hint: 'hint-button' }

/** The tutorial belongs to the first level only. */
export const shouldRunTutorial = ({ isFirstLevel, tutorialDone, replay }) => isFirstLevel && (!tutorialDone || replay)
