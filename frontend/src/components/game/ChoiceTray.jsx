import { useId, useRef } from 'react'
import { nextFocusIndex, optionIndexFromKey } from './labels.js'

/**
 * The choice tray: 3 or 4 words as a radio group.
 * Keys: arrows, Home and End move focus; Enter or Space chooses the focused word; 1 to 4 choose that word at once.
 * Touch and mouse: tap a word. A choice is final for the tray, so the arrows only move focus (they do not choose).
 * Props: options (string[]), value (last chosen word or null), result ('correct' | 'wrong' | null: result for `value`),
 *        tried (string[]: words already tried and wrong for this blank; struck out with an x, cannot be chosen again),
 *        removed (string[]: words taken away by a hint), conflicts (string[]: words that do not fit the letters already
 *        shown; marked with a not-equal sign and a dashed edge, still choosable), disabled, label, onChoose(word).
 * Test IDs: choice-<n> (n from 1).
 */
export default function ChoiceTray({ options, value = null, result = null, tried = [], removed = [], conflicts = [], disabled = false, label = 'Choose the missing word', onChoose }) {
  const refs = useRef([])
  const labelId = useId()
  const off = (w) => removed.includes(w) || tried.includes(w)
  const live = options.map((w, i) => ({ w, i })).filter(({ w }) => !off(w))
  const firstLive = live[0]?.i ?? 0

  const choose = (i) => {
    const w = options[i]
    if (disabled || off(w)) return
    onChoose?.(w)
  }

  function onKeyDown(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const num = optionIndexFromKey(e.key, options.length)
    if (num !== null) {
      e.preventDefault()
      choose(num)
      return
    }
    const cur = refs.current.findIndex((el) => el === document.activeElement)
    // Skip removed options when moving focus.
    let next = nextFocusIndex(cur < 0 ? firstLive : cur, e.key, options.length)
    if (next === null) return
    e.preventDefault()
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
    for (let guard = 0; guard < options.length && off(options[next]) && e.key.startsWith('Arrow'); guard++) next = (next + step + options.length) % options.length
    refs.current[next]?.focus()
  }

  return (
    <div className="kc-tray">
      <span id={labelId} className="sr-only">
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={labelId} className="kc-tray__list" onKeyDown={onKeyDown}>
        {options.map((word, i) => {
          const isRemoved = removed.includes(word)
          const isTried = tried.includes(word) && !isRemoved
          const isConflict = conflicts.includes(word) && !isRemoved && !isTried
          const checked = value === word
          const state = isRemoved ? 'removed' : isTried ? 'tried' : checked ? result ?? 'chosen' : isConflict ? 'conflict' : 'idle'
          return (
            <button
              key={word}
              ref={(el) => (refs.current[i] = el)}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-disabled={isRemoved || isTried || disabled || undefined}
              tabIndex={checked || (value === null || !options.includes(value)) && i === firstLive ? 0 : -1}
              className="kc-choice"
              data-testid={`choice-${i + 1}`}
              data-state={state}
              onClick={() => choose(i)}
            >
              <span className="kc-choice__key" aria-hidden="true">
                {i + 1}
              </span>
              <span className="kc-choice__word">{word}</span>
              {isRemoved ? <span className="sr-only"> (removed by a hint)</span> : null}
              {isTried ? <span className="sr-only"> (already tried, not correct)</span> : null}
              {isConflict ? <span className="sr-only"> (does not fit the letters shown)</span> : null}
              {state === 'wrong' || isTried ? <span className="kc-choice__mark" aria-hidden="true">x</span> : null}
              {isConflict ? <span className="kc-choice__mark" aria-hidden="true">≠</span> : null}
              {state === 'correct' ? <span className="kc-choice__mark kc-choice__mark--ok" aria-hidden="true">✓</span> : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
