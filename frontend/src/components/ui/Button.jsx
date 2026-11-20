import Icon from './Icon.jsx'

/**
 * Text button.
 * Props: variant ('primary' | 'secondary' | 'lantern' | 'ghost'), size ('md' | 'lg'),
 * icon (Icon name shown before the label), busy (working state, keeps the label), disabled,
 * type, onClick. Other props (data-testid, aria-*) pass through.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  icon,
  busy = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={`kc-btn kc-btn--${variant} kc-btn--${size} ${className}`.trim()}
      disabled={disabled}
      aria-busy={busy || undefined}
      data-busy={busy || undefined}
      {...rest}
    >
      {icon ? <Icon name={icon} /> : null}
      <span className="kc-btn__label">{children}</span>
    </button>
  )
}
