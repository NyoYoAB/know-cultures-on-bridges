// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SettingsPage from './SettingsPage.jsx'
import { AuthContext } from '../context/authContext.js'
import { SettingsContext } from '../context/settingsContext.js'

afterEach(cleanup)

const auth = { signedIn: false, loginError: null, signOut() {} }
const settings = {
  settings: { textSize: 'normal', quality: 'auto', reducedMotion: false, music: true, effects: true, voice: true, haptics: true },
  update() {},
  saveFailed: false,
}

describe('SettingsPage', () => {
  it('renders and links to the privacy settings', () => {
    render(
      <MemoryRouter>
        <AuthContext.Provider value={auth}>
          <SettingsContext.Provider value={settings}>
            <SettingsPage />
          </SettingsContext.Provider>
        </AuthContext.Provider>
      </MemoryRouter>,
    )
    expect(screen.getByTestId('settings-page')).toBeTruthy()
    const links = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(links).toContain('/settings/privacy')
  })
})
