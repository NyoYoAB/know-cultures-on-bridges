// Music and effects (ADR-0007). Howl is injected so the logic runs in tests without a browser.
// Audio starts only after the first user gesture. A missing file never throws.

export function createAudioEngine({ Howl, config }) {
  let unlocked = false
  let settings = { music: true, effects: true }
  let currentWorld = null
  let wantedWorld = null
  let paused = false
  const tracks = new Map()
  let sfx = null

  const loadTrack = (worldId) => {
    if (!tracks.has(worldId)) {
      const src = config.music[worldId]
      if (!src) return null
      tracks.set(worldId, new Howl({ src: [src], loop: true, volume: 0, html5: true, onloaderror: () => {} }))
    }
    return tracks.get(worldId)
  }

  const musicOn = () => unlocked && settings.music && !paused

  function syncMusic() {
    const target = musicOn() ? wantedWorld : null
    if (target === currentWorld) return
    if (currentWorld) {
      const oldWorld = currentWorld
      const old = tracks.get(oldWorld)
      old.fade(old.volume(), 0, config.musicFadeMs)
      // Pause the faded-out track, unless the player came back to it meanwhile.
      setTimeout(() => {
        if (currentWorld !== oldWorld) old.pause()
      }, config.musicFadeMs)
    }
    currentWorld = target
    if (target) {
      const next = loadTrack(target)
      if (!next) {
        currentWorld = null
        return
      }
      if (!next.playing()) next.play()
      next.fade(0, config.musicVolume, config.musicFadeMs)
    }
  }

  return {
    /** Call from the first tap or key press. */
    unlock() {
      if (unlocked) return
      unlocked = true
      syncMusic()
    },
    isUnlocked: () => unlocked,
    /** Turning music off stops it at once (no fade). */
    applySettings(next) {
      const musicTurnedOff = settings.music && !next.music
      settings = { music: next.music, effects: next.effects }
      if (musicTurnedOff && currentWorld) {
        tracks.forEach((h) => h.stop())
        currentWorld = null
        return
      }
      if (!settings.effects && sfx) sfx.stop()
      syncMusic()
    },
    setWorld(worldId) {
      wantedWorld = worldId
      syncMusic()
    },
    playEffect(name) {
      if (!unlocked || !settings.effects || !config.sfx.sprite[name]) return
      sfx ??= new Howl({ src: [config.sfx.src], sprite: config.sfx.sprite, volume: config.effectsVolume, onloaderror: () => {} })
      sfx.play(name)
    },
    /** App goes to the background: pause. Returns: resume only if music is still on. */
    setBackground(isBackground) {
      paused = isBackground
      if (isBackground) {
        tracks.forEach((h) => h.pause())
        currentWorld = null
      } else {
        syncMusic()
      }
    },
  }
}
