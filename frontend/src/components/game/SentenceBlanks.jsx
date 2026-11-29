import { blankLabel, parseSentence } from './labels.js'

/**
 * One blank as a button with letter slots.
 * blank: { id, n, of, length, letters: string[] (known letters by position, '' when unknown),
 *          crossings: number[] (slot indexes that cross another blank), crossesWith: number[] (blank numbers),
 *          filledWord: string | null, status: 'empty' | 'filled' | 'wrong' | 'hinted' }
 * active: this blank is the one being answered. onSelect(blankId).
 * Crossing slots carry a diamond mark and a thicker edge (shape, not only colour). The active blank carries a pointer.
 */
export function BlankButton({ blank, active = false, disabled = false, onSelect }) {
  const { id, n, length, letters = [], crossings = [], filledWord = null, status = 'empty' } = blank
  const shown = filledWord ? filledWord.toUpperCase().split('') : letters.map((l) => (l ? l.toUpperCase() : ''))
  return (
    <button
      type="button"
      className="kc-blank"
      data-testid={`blank-${n}`}
      data-state={filledWord ? 'filled' : status}
      data-active={active || undefined}
      aria-label={blankLabel({ ...blank, filledWord })}
      aria-current={active ? 'true' : undefined}
      disabled={disabled}
      onClick={() => onSelect?.(id)}
    >
      <span className="kc-blank__slots" aria-hidden="true" style={{ '--kc-len': length }}>
        {Array.from({ length }, (_, i) => (
          <span key={i} className="kc-slot" data-known={shown[i] ? 'true' : undefined} data-crossing={crossings.includes(i) || undefined}>
            {shown[i] ?? ''}
          </span>
        ))}
      </span>
      {status === 'wrong' && !filledWord ? <span className="kc-blank__mark" aria-hidden="true">x</span> : null}
      {filledWord ? <span className="kc-blank__mark kc-blank__mark--ok" aria-hidden="true">✓</span> : null}
    </button>
  )
}

/**
 * A sentence with its blanks in the text.
 * sentence: { id, text } where text has markers like "I drink {b1} today."
 * blanks: array of blank objects (see BlankButton). Blanks not in this sentence are ignored.
 * Props: activeId, onSelect(blankId), disabled.
 * The text is one readable sentence for a screen reader: words and blank buttons in order.
 */
export default function SentenceBlanks({ sentence, blanks, activeId, onSelect, disabled = false, ...rest }) {
  const byId = new Map(blanks.map((b) => [b.id, b]))
  const parts = parseSentence(sentence.text)
  return (
    <p className="kc-sentence" data-testid={`sentence-${sentence.id}`} {...rest}>
      {parts.map((p, i) => {
        if (p.type === 'text') return <span key={i}>{p.value}</span>
        const blank = byId.get(p.id)
        if (!blank) return <span key={i} className="sr-only">(missing blank {p.id})</span>
        return <BlankButton key={i} blank={blank} active={activeId === p.id} disabled={disabled} onSelect={onSelect} />
      })}
    </p>
  )
}
