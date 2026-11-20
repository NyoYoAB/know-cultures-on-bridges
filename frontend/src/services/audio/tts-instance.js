import { createNativeTts, createWebTts } from './tts.js'
import { isAndroidApp } from '../native/platform.js'

let ttsPromise = null

/** Make the right adapter once. Resolves to null when the device has no speech support. */
export function getTts() {
  ttsPromise ??= (async () => {
    if (isAndroidApp()) {
      const { TextToSpeech } = await import('@capacitor-community/text-to-speech')
      const { languages } = await TextToSpeech.getSupportedLanguages()
      return createNativeTts(TextToSpeech, languages)
    }
    if (typeof window === 'undefined') return null
    return createWebTts(window.speechSynthesis, window.SpeechSynthesisUtterance)
  })().catch(() => null)
  return ttsPromise
}
