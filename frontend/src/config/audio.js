// Audio files and sprite map (ADR-0007). The files come from S-22 (UI developer).
// TODO(ui, S-22): confirm the file paths and the sprite times below when the audio lands.
// Until the files exist, a missing file is skipped without an error.
export const audioConfig = {
  musicFadeMs: 1500,
  musicVolume: 0.5,
  effectsVolume: 0.8,
  // One looping track per world.
  music: {
    w1: '/audio/music/w1.ogg',
    w2: '/audio/music/w2.ogg',
    w3: '/audio/music/w3.ogg',
    w4: '/audio/music/w4.ogg',
    w5: '/audio/music/w5.ogg',
  },
  // One sprite for all effects: name -> [startMs, durationMs].
  sfx: {
    src: '/audio/sfx.ogg',
    sprite: {
      correct: [0, 800],
      wrong: [1000, 600],
      cross: [2000, 1200],
      complete: [3500, 2000],
      tap: [6000, 150],
    },
  },
}
