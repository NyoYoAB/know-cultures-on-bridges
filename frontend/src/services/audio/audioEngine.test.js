import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createAudioEngine } from './audioEngine.js'

const config = {
  musicFadeMs: 100,
  musicVolume: 0.5,
  effectsVolume: 1,
  music: { w1: 'a.ogg', w2: 'b.ogg' },
  sfx: { src: 's.ogg', sprite: { correct: [0, 500] } },
}

let made
class FakeHowl {
  constructor(opts) {
    this.opts = opts
    this._vol = 0
    this._playing = false
    this.play = vi.fn((id) => {
      this._playing = true
      return id
    })
    this.pause = vi.fn(() => {
      this._playing = false
    })
    this.stop = vi.fn(() => {
      this._playing = false
    })
    this.fade = vi.fn()
    made.push(this)
  }
  volume() {
    return this._vol
  }
  playing() {
    return this._playing
  }
}

beforeEach(() => {
  made = []
  vi.useFakeTimers()
})

const on = { music: true, effects: true }

describe('audio engine', () => {
  it('plays nothing before the first gesture', () => {
    const e = createAudioEngine({ Howl: FakeHowl, config })
    e.applySettings(on)
    e.setWorld('w1')
    e.playEffect('correct')
    expect(made).toHaveLength(0)
    e.unlock()
    expect(made[0].play).toHaveBeenCalled()
    expect(made[0].fade).toHaveBeenCalledWith(0, 0.5, 100)
  })

  it('cross-fades when the world changes', () => {
    const e = createAudioEngine({ Howl: FakeHowl, config })
    e.applySettings(on)
    e.unlock()
    e.setWorld('w1')
    e.setWorld('w2')
    expect(made[0].fade).toHaveBeenLastCalledWith(0, 0, 100)
    expect(made[1].play).toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(made[0].pause).toHaveBeenCalled()
  })

  it('stops music at once when it is turned off, and resumes when on again', () => {
    const e = createAudioEngine({ Howl: FakeHowl, config })
    e.applySettings(on)
    e.unlock()
    e.setWorld('w1')
    e.applySettings({ music: false, effects: true })
    expect(made[0].stop).toHaveBeenCalled()
    e.applySettings(on)
    expect(made[0].play).toHaveBeenCalledTimes(2)
  })

  it('does not play effects when they are off', () => {
    const e = createAudioEngine({ Howl: FakeHowl, config })
    e.applySettings({ music: true, effects: false })
    e.unlock()
    e.playEffect('correct')
    expect(made).toHaveLength(0)
    e.applySettings(on)
    e.playEffect('correct')
    expect(made[0].play).toHaveBeenCalledWith('correct')
    e.playEffect('unknown')
    expect(made[0].play).toHaveBeenCalledTimes(1)
  })

  it('resumes music after background only if it is on', () => {
    const e = createAudioEngine({ Howl: FakeHowl, config })
    e.applySettings(on)
    e.unlock()
    e.setWorld('w1')
    e.setBackground(true)
    expect(made[0].pause).toHaveBeenCalled()
    e.applySettings({ music: false, effects: true })
    e.setBackground(false)
    expect(made[0].play).toHaveBeenCalledTimes(1)
    e.applySettings(on)
    expect(made[0].play).toHaveBeenCalledTimes(2)
  })

  it('ignores a world with no track', () => {
    const e = createAudioEngine({ Howl: FakeHowl, config })
    e.applySettings(on)
    e.unlock()
    expect(() => e.setWorld('w9')).not.toThrow()
  })
})
