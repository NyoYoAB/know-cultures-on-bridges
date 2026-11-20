import { describe, expect, it, vi } from 'vitest'
import { createNativeTts, createWebTts, pickVoice } from './tts.js'

const v = (name, lang, localService = true) => ({ name, lang, localService })

describe('pickVoice', () => {
  it('returns null with no English voice', () => {
    expect(pickVoice([v('Hans', 'de-DE')])).toBeNull()
    expect(pickVoice([])).toBeNull()
  })
  it('prefers enhanced, then local en-GB, then en-US', () => {
    expect(pickVoice([v('A', 'en-US'), v('B', 'en-GB')]).name).toBe('B')
    expect(pickVoice([v('A', 'en-GB', false), v('B', 'en-US')]).name).toBe('B')
    expect(pickVoice([v('A', 'en-GB'), v('Samantha (Enhanced)', 'en-US')]).name).toBe('Samantha (Enhanced)')
  })
  it('accepts en_US style codes', () => {
    expect(pickVoice([v('A', 'en_US')]).name).toBe('A')
  })
})

describe('web tts', () => {
  const Utt = class { constructor(text) { this.text = text } }
  it('speaks with the chosen voice and is unavailable without one', () => {
    const synth = { getVoices: () => [v('A', 'en-GB')], speak: vi.fn(), cancel: vi.fn() }
    const tts = createWebTts(synth, Utt)
    expect(tts.available()).toBe(true)
    tts.speak('Hello')
    expect(synth.speak.mock.calls[0][0]).toMatchObject({ text: 'Hello', lang: 'en-GB' })
    const none = createWebTts({ getVoices: () => [], speak: vi.fn(), cancel: vi.fn() }, Utt)
    expect(none.available()).toBe(false)
  })
  it('returns null when speech is not supported', () => {
    expect(createWebTts(undefined, undefined)).toBeNull()
  })
})

describe('native tts', () => {
  it('speaks only when English exists', async () => {
    const plugin = { speak: vi.fn(), stop: vi.fn() }
    const yes = createNativeTts(plugin, ['de-DE', 'en-GB'])
    await yes.speak('Hi')
    expect(plugin.speak).toHaveBeenCalledOnce()
    const no = createNativeTts(plugin, ['de-DE'])
    expect(no.available()).toBe(false)
  })
})
