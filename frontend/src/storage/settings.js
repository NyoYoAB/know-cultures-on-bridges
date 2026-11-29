export const TEXT_SIZES = ['normal', 'large', 'xlarge']
export const QUALITIES = ['auto', 'high', 'medium', 'low']

export const DEFAULT_SETTINGS = {
  textSize: 'normal',
  reducedMotion: false,
  quality: 'auto',
  music: true,
  effects: true,
  voice: true,
  haptics: true,
}

/** Keep only known keys with valid values. Bad stored data falls back to defaults. */
export function normalizeSettings(raw, base = DEFAULT_SETTINGS) {
  const s = { ...base }
  if (!raw || typeof raw !== 'object') return s
  if (TEXT_SIZES.includes(raw.textSize)) s.textSize = raw.textSize
  if (QUALITIES.includes(raw.quality)) s.quality = raw.quality
  for (const k of ['reducedMotion', 'music', 'effects', 'voice', 'haptics']) {
    if (typeof raw[k] === 'boolean') s[k] = raw[k]
  }
  return s
}

/** First run: honour the OS reduced-motion request (FR-14). */
export function firstRunSettings(prefersReducedMotion) {
  return { ...DEFAULT_SETTINGS, reducedMotion: Boolean(prefersReducedMotion) }
}
