import { useId } from 'react'

/**
 * On/off switch with a visible label and an optional description.
 * The state shows by thumb position, a check or cross mark, and the text "On" or "Off", not by colour alone.
 * Props: label, description, checked, onChange(nextChecked), disabled.
 */
export default function Toggle({ label, description, checked, onChange, disabled = false, ...rest }) {
  const id = useId()
  const descId = description ? `${id}-d` : undefined
  return (
    <div className="kc-toggle" data-disabled={disabled || undefined}>
      <div className="kc-toggle__text">
        <span id={`${id}-l`} className="kc-toggle__label">
          {label}
        </span>
        {description ? (
          <span id={descId} className="kc-toggle__desc">
            {description}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        aria-describedby={descId}
        disabled={disabled}
        className="kc-toggle__switch"
        onClick={() => onChange?.(!checked)}
        {...rest}
      >
        <span className="kc-toggle__track" aria-hidden="true">
          <span className="kc-toggle__thumb">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
              {checked ? <path d="M5 12.5l5 5 9-10" /> : <path d="M7 7l10 10M17 7L7 17" />}
            </svg>
          </span>
        </span>
        <span className="kc-toggle__state" aria-hidden="true">
          {checked ? 'On' : 'Off'}
        </span>
      </button>
    </div>
  )
}
