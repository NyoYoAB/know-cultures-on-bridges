// Text to speech adapter (ADR-0007). One interface: speak(text, { rate }).
// Web and iOS use Web Speech. The Android app uses the Capacitor plugin.

const PREFERRED = ['en-GB', 'en-US']

/** Choose the best English voice: local, enhanced or premium names first, then en-GB, en-US, other en-*. */
export function pickVoice(voices) {
  const english = (voices || []).filter((v) => /^en([-_]|$)/i.test(v.lang))
  if (english.length === 0) return null
  const score = (v) => {
    const lang = v.lang.replace('_', '-')
    let s = 0
    if (/enhanced|premium|natural/i.test(v.name)) s += 4
    if (v.localService) s += 2
    const i = PREFERRED.findIndex((p) => p.toLowerCase() === lang.toLowerCase())
    if (i >= 0) s += 2 - i
    return s
  }
  return [...english].sort((a, b) => score(b) - score(a))[0]
}

/** Web Speech adapter. `synth` is window.speechSynthesis, injected so it can be tested. */
export function createWebTts(synth, Utterance) {
  if (!synth || !Utterance) return null
  let voice = null
  const refresh = () => {
    voice = pickVoice(synth.getVoices())
    listeners.forEach((l) => l())
  }
  const listeners = new Set()
  refresh()
  synth.addEventListener?.('voiceschanged', refresh)
  return {
    available: () => voice !== null,
    onChange: (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    speak(text, { rate = 0.9 } = {}) {
      if (!voice) return
      synth.cancel()
      const u = new Utterance(text)
      u.voice = voice
      u.lang = voice.lang
      u.rate = rate
      synth.speak(u)
    },
    stop: () => synth.cancel(),
  }
}

/** Android adapter over @capacitor-community/text-to-speech. `plugin` is injected. */
export function createNativeTts(plugin, supportedLanguages) {
  const english = (supportedLanguages || []).some((l) => /^en/i.test(l))
  return {
    available: () => english,
    onChange: () => () => {},
    async speak(text, { rate = 0.9 } = {}) {
      if (!english) return
      await plugin.speak({ text, lang: 'en-GB', rate, category: 'ambient' })
    },
    stop: () => plugin.stop(),
  }
}
