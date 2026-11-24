// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

// The scene hook is under our control: the test says when the engine is ready.
const scene = { engine: null, anchors: [], failed: false }
vi.mock('../../hooks/useScene.js', () => ({ useScene: () => scene }))
// Every audio call does nothing.
const silent = new Proxy({}, { get: () => () => {} })
vi.mock('../../hooks/useAudio.js', () => ({ useAudio: () => silent }))
vi.mock('../../hooks/useCompactLayout.js', () => ({ useCompactLayout: () => false }))
vi.mock('../../services/diagnostics/instance.js', () => ({ diagnostics: { track() {} } }))
vi.mock('../../storage/index.js', () => ({
  loadSession: vi.fn().mockResolvedValue(null),
  saveSession: vi.fn().mockResolvedValue(true),
  clearSession: vi.fn().mockResolvedValue(undefined),
  hasTutorialReplay: vi.fn().mockResolvedValue(false),
  setTutorialReplay: vi.fn().mockResolvedValue(undefined),
}))

import LevelPlay from './LevelPlay.jsx'
import { ProgressContext } from '../../context/progressContext.js'
import { SettingsContext } from '../../context/settingsContext.js'
import { sampleLevel } from '../../game/core/fixtures.js'

afterEach(() => {
  cleanup()
  Object.assign(scene, { engine: null, anchors: [], failed: false })
})

const settings = {
  settings: { textSize: 'normal', quality: 'auto', reducedMotion: false, music: true, effects: true, voice: true, haptics: true },
  update() {},
  saveFailed: false,
}
const progress = {
  progress: { levels: {}, tutorialDone: true },
  completed: new Set(),
  bestStars: () => 0,
  complete() {},
  markTutorialDone() {},
  ready: true,
}
// An engine that does nothing: every method the level calls returns a resolved promise.
const idleEngine = new Proxy({}, { get: (_, name) => (name === 'onAnchors' ? () => () => {} : () => Promise.resolve()) })

const ui = () => (
  <MemoryRouter>
    <SettingsContext.Provider value={settings}>
      <ProgressContext.Provider value={progress}>
        <LevelPlay level={sampleLevel()} />
      </ProgressContext.Provider>
    </SettingsContext.Provider>
  </MemoryRouter>
)

describe('scene loading overlay (S-49)', () => {
  it('shows a status message while the engine is not ready', async () => {
    render(ui())
    await screen.findByTestId('level-page')
    const overlay = screen.getByText('Loading the scene').closest('[role="status"]')
    expect(overlay).toBeTruthy()
    expect(overlay.className).toContain('kc-level__loading')
    // The spinner is decoration: hidden from screen readers.
    expect(overlay.querySelector('[aria-hidden="true"]')).toBeTruthy()
  })

  it('goes away when the engine is ready', async () => {
    const { rerender } = render(ui())
    await screen.findByText('Loading the scene')
    scene.engine = idleEngine
    rerender(ui())
    await waitFor(() => expect(screen.queryByText('Loading the scene')).toBeNull())
  })

  it('does not show when the scene failed (no WebGL): the note is shown instead', async () => {
    scene.failed = true
    render(ui())
    await screen.findByTestId('level-page')
    expect(screen.queryByText('Loading the scene')).toBeNull()
    expect(screen.getByRole('note').textContent).toMatch(/could not load/i)
  })
})

