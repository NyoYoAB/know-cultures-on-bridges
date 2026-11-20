import { kvGet, kvSet } from './kv.js'
import { normalizeSettings, firstRunSettings } from './settings.js'
import { EMPTY_PROGRESS } from './progress.js'

export async function loadSettings(prefersReducedMotion) {
  const raw = await kvGet('settings')
  return raw ? normalizeSettings(raw) : firstRunSettings(prefersReducedMotion)
}
export const saveSettings = (settings) => kvSet('settings', settings)

export async function loadProgress() {
  const raw = await kvGet('progress')
  return raw && typeof raw === 'object' && raw.levels ? raw : EMPTY_PROGRESS
}
export const saveProgress = (progress) => kvSet('progress', progress)

export async function hasSeenAgeNotice() {
  return (await kvGet('ageNoticeSeen')) === true
}
export const markAgeNoticeSeen = () => kvSet('ageNoticeSeen', true)
