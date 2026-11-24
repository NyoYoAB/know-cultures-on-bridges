import { kvDel, kvGet, kvSet } from './kv.js'
import { normalizeSettings, firstRunSettings } from './settings.js'
import { normalizeConsent } from './consent.js'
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

// Mid-level state for resume (FR-16): saved after each answer, removed on completion.
export const saveSession = (session) => kvSet('session:' + session.levelId, session)
export const loadSession = (levelId) => kvGet('session:' + levelId)
export const clearSession = (levelId) => kvDel('session:' + levelId)

// Worlds the player has already seen open, so a newly opened world gets a short reveal (S-25).
export async function loadSeenWorlds() {
  const raw = await kvGet('seenWorlds')
  return Array.isArray(raw) ? raw : []
}
export const saveSeenWorlds = (ids) => kvSet('seenWorlds', ids)
// "Replay tutorial" from the settings. It lives only on this device: the synced flag tutorialDone never goes back to false.
export async function hasTutorialReplay() {
  return (await kvGet('tutorialReplay')) === true
}
export const setTutorialReplay = (on) => (on ? kvSet('tutorialReplay', true) : kvDel('tutorialReplay'))
export async function loadConsent() {
  return normalizeConsent(await kvGet('consent'))
}
export const saveConsent = (consent) => kvSet('consent', consent)
