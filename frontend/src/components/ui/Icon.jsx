// Small inline icon set. Icons are decorative by default (aria-hidden); the control that holds them gives the name.
const PATHS = {
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M4.5 12.5l5 5 10-11',
  cross: 'M6 6l12 12M18 6L6 18',
  info: 'M12 11v6M12 7.2v.1',
  warning: 'M12 8v5M12 16.3v.1',
  back: 'M14.5 5.5L8 12l6.5 6.5',
  next: 'M9.5 5.5L16 12l-6.5 6.5',
  hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  play: 'M8 5.5v13l11-6.5z',
  home: 'M4 11l8-7 8 7M6 10v9h12v-9',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6',
  music: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  sound: 'M4 9.5v5h4l5 4v-13l-5 4zM16.5 9a4.5 4.5 0 0 1 0 6',
  mute: 'M4 9.5v5h4l5 4v-13l-5 4zM16 9.5l5 5M21 9.5l-5 5',
  replay: 'M5 12a7 7 0 1 0 2.2-5.1M5 4.5V8h3.5',
  map: 'M3.5 6l5.5-2 6 2 5.5-2v14l-5.5 2-6-2-5.5 2zM9 4v14M15 6v14',
}

const FILLED = new Set(['play'])
const RING = new Set(['info', 'warning'])

/** @param {{ name: keyof typeof PATHS, size?: string }} props */
export default function Icon({ name, size = '1.25em' }) {
  const d = PATHS[name]
  if (!d) return null
  return (
    <svg
      className="kc-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={FILLED.has(name) ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {RING.has(name) ? <circle cx="12" cy="12" r="9.5" /> : null}
      <path d={d} />
    </svg>
  )
}
