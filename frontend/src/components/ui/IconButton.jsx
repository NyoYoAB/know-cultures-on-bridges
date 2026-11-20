import Icon from './Icon.jsx'

/**
 * Button with an icon only. `label` is required: it is the accessible name and the tooltip.
 * Props: icon (Icon name), label, variant ('secondary' | 'ghost' | 'primary'), pressed (for toggle buttons).
 */
export default function IconButton({ icon, label, variant = 'secondary', pressed, type = 'button', className = '', ...rest }) {
  if (!label) throw new Error('IconButton needs a label')
  return (
    <button
      type={type}
      className={`kc-btn kc-btn--${variant} kc-btn--icon ${className}`.trim()}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      {...rest}
    >
      <Icon name={icon} size="1.5em" />
    </button>
  )
}
