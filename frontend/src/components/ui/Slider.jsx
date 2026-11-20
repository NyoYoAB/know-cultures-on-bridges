import { useId } from 'react'

/**
 * Slider on a native range input (keyboard, touch and screen readers work by default).
 * Props: label, value, min, max, step, onChange(number), format(value) for the shown and spoken value.
 */
export default function Slider({ label, value, min = 0, max = 100, step = 1, onChange, format = (v) => String(v), ...rest }) {
  const id = useId()
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="kc-slider">
      <label htmlFor={id} className="kc-slider__label">
        {label}
      </label>
      <output htmlFor={id} className="kc-slider__value">
        {format(value)}
      </output>
      <input
        id={id}
        type="range"
        className="kc-slider__input"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        style={{ '--kc-slider-fill': `${pct}%` }}
        onChange={(e) => onChange?.(Number(e.target.value))}
        {...rest}
      />
    </div>
  )
}
