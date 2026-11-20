// Quality tiers and the 2-second frame-time probe (ADR-0002).

/** Settings per tier. Effects (S-16) read these; they must not invent their own numbers. */
export const TIERS = {
  high: { name: 'high', maxResolution: 2, antialias: true, particleScale: 1, waterScale: 1, animatedWater: true, ambientDrift: true },
  medium: { name: 'medium', maxResolution: 1.5, antialias: true, particleScale: 0.5, waterScale: 0.5, animatedWater: true, ambientDrift: true },
  low: { name: 'low', maxResolution: 1, antialias: false, particleScale: 0, waterScale: 0, animatedWater: false, ambientDrift: false },
}

export const TIER_ORDER = ['high', 'medium', 'low']
export const PROBE_MS = 2000
export const WARMUP_FRAMES = 5

// 60 fps = 16.7 ms. A tier is chosen from the p90 frame time so that one slow frame does not lower it.
export const HIGH_MAX_P90_MS = 18.5
export const MEDIUM_MAX_P90_MS = 26

export function percentile(values, p) {
  if (!values.length) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const i = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))
  return sorted[i]
}

/** Choose a tier from frame times in ms. Too few samples keep the safe middle choice. */
export function pickTier(frameTimesMs) {
  if (frameTimesMs.length < 20) return 'medium'
  const p90 = percentile(frameTimesMs, 90)
  if (p90 <= HIGH_MAX_P90_MS) return 'high'
  if (p90 <= MEDIUM_MAX_P90_MS) return 'medium'
  return 'low'
}

/**
 * Collects frame times for `durationMs`, then reports a tier once.
 * Feed it with `add(dtMs)`. Returns the tier when the probe ends, otherwise null.
 */
export function createFrameProbe(durationMs = PROBE_MS) {
  const samples = []
  let elapsed = 0
  let warmup = WARMUP_FRAMES
  let done = false
  return {
    add(dtMs) {
      if (done) return null
      // The first frames include shader compile and texture upload: they count for neither time nor samples.
      if (warmup > 0) {
        warmup--
        return null
      }
      samples.push(dtMs)
      elapsed += dtMs
      if (elapsed >= durationMs) {
        done = true
        return pickTier(samples)
      }
      return null
    },
    get done() {
      return done
    },
  }
}

/** Device pixel ratio cap for a tier. */
export function resolutionFor(tier, devicePixelRatio = 1) {
  return Math.max(1, Math.min(devicePixelRatio, TIERS[tier].maxResolution))
}
