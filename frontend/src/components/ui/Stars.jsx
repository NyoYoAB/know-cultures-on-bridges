/**
 * Star rating. The meaning is in the text ("2 of 3 stars"), in the shape (solid filled star versus
 * dashed empty outline) and in the order, not in colour.
 * Props: value (0..max), max (default 3), size ('md' | 'lg'), showText (visible text; default true).
 * With showText false the row gets role="img" and the text as its label.
 */
export default function Stars({ value, max = 3, size = 'md', showText = true, className = '', ...rest }) {
  const text = `${value} of ${max} ${max === 1 ? 'star' : 'stars'}`
  const rowProps = showText ? { 'aria-hidden': true } : { role: 'img', 'aria-label': text }
  return (
    <span className={`kc-stars kc-stars--${size} ${className}`.trim()} data-value={value} {...rest}>
      <span className="kc-stars__row" {...rowProps}>
        {Array.from({ length: max }, (_, i) => {
          const on = i < value
          return (
            <svg key={i} className="kc-stars__star" data-on={on} style={{ '--i': i }} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <path
                d="M16 3.2l3.7 8 8.7 1-6.5 5.9 1.8 8.6L16 22.3l-7.7 4.4 1.8-8.6-6.5-5.9 8.7-1z"
                fill={on ? 'var(--c-star-fill)' : 'none'}
                stroke={on ? 'var(--c-star-edge)' : 'var(--c-ink-soft)'}
                strokeWidth={on ? 2 : 1.8}
                strokeDasharray={on ? undefined : '3 2.6'}
                strokeLinejoin="round"
              />
            </svg>
          )
        })}
      </span>
      {showText ? <span className="kc-stars__text">{text}</span> : null}
    </span>
  )
}
