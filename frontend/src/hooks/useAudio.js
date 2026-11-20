import { useContext } from 'react'
import { AudioContext } from '../context/audioContext.js'

/** setWorld(id), playEffect(name), speak(text), canSpeak, haptic(kind). */
export function useAudio() {
  const ctx = useContext(AudioContext)
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider')
  return ctx
}
