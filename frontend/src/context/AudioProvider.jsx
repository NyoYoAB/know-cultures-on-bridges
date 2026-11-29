import { useEffect, useMemo, useState } from 'react'
import { Howl } from 'howler'
import { AudioContext } from './audioContext.js'
import { audioConfig } from '../config/audio.js'
import { createAudioEngine } from '../services/audio/audioEngine.js'
import { getTts } from '../services/audio/tts-instance.js'
import { haptic } from '../services/native/platform.js'
import { useSettings } from '../hooks/useSettings.js'

export function AudioProvider({ children }) {
  const { settings } = useSettings()
  const [engine] = useState(() => createAudioEngine({ Howl, config: audioConfig }))
  const [tts, setTts] = useState(null)
  const [voiceAvailable, setVoiceAvailable] = useState(false)

  // Unlock audio on the first gesture (browser autoplay rules).
  useEffect(() => {
    const unlock = () => engine.unlock()
    const opts = { once: true, capture: true }
    window.addEventListener('pointerdown', unlock, opts)
    window.addEventListener('keydown', unlock, opts)
    return () => {
      window.removeEventListener('pointerdown', unlock, opts)
      window.removeEventListener('keydown', unlock, opts)
    }
  }, [engine])

  useEffect(() => {
    const onVisibility = () => engine.setBackground(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [engine])

  useEffect(() => {
    engine.applySettings(settings)
  }, [engine, settings])

  useEffect(() => {
    let off = () => {}
    let cancelled = false
    getTts().then((adapter) => {
      if (cancelled || !adapter) return
      setTts(adapter)
      setVoiceAvailable(adapter.available())
      off = adapter.onChange(() => setVoiceAvailable(adapter.available()))
    })
    return () => {
      cancelled = true
      off()
    }
  }, [])

  useEffect(() => {
    if (!settings.voice) tts?.stop()
  }, [settings.voice, tts])

  const value = useMemo(
    () => ({
      setWorld: (id) => engine.setWorld(id),
      playEffect: (name) => engine.playEffect(name),
      /** Speak a completed sentence. Hidden when voice is off or the device has no English voice. */
      speak: (text) => (settings.voice ? tts?.speak(text) : undefined),
      canSpeak: settings.voice && voiceAvailable,
      haptic: (kind) => haptic(settings.haptics, kind),
    }),
    [engine, tts, voiceAvailable, settings.voice, settings.haptics],
  )
  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
}
