import { Button } from '../ui/index.js'

/**
 * Hint button with the number of hints left. Test ID: hint-button. Key H is bound by the page.
 * Props: left (number), onHint(), disabled.
 */
export default function HintButton({ left, onHint, disabled = false }) {
  const none = left <= 0
  return (
    <Button variant="secondary" icon="hint" onClick={onHint} disabled={disabled || none} data-testid="hint-button" aria-keyshortcuts="H">
      Hint <span className="kc-nowrap">({left} left)</span>
    </Button>
  )
}
