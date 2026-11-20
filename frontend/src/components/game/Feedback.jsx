import { Icon } from '../ui/index.js'

/**
 * Feedback for an answer. Always three things together: an icon, text, and motion (a pop or a shake).
 * The text is also sent to a polite live region, so a screen reader announces it.
 * Keep this component mounted all the time and change its props: a live region must exist before its text changes.
 * Props: kind ('correct' | 'wrong' | 'hint' | null), text, explanationTestId (set on the text of a wrong answer).
 * Test ID: feedback-explanation (wrong answers).
 */
export default function Feedback({ kind = null, text = '' }) {
  const icon = kind === 'correct' ? 'check' : kind === 'wrong' ? 'cross' : 'hint'
  return (
    <div className="kc-feedback" data-kind={kind ?? 'none'} role="status" aria-live="polite" aria-atomic="true">
      {kind && text ? (
        // The key restarts the motion for each new message.
        <div className="kc-feedback__box" key={`${kind}:${text}`}>
          <span className="kc-feedback__icon">
            <Icon name={icon} size="1.5em" />
          </span>
          <p className="kc-feedback__text" data-testid={kind === 'wrong' ? 'feedback-explanation' : undefined}>
            {text}
          </p>
        </div>
      ) : null}
    </div>
  )
}
