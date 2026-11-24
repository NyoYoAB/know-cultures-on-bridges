// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DeleteAccountPage from './DeleteAccountPage.jsx'
import { AuthContext } from '../context/authContext.js'

// jsdom has no modal <dialog> support.
HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close ??= function close() {
  this.removeAttribute('open')
}

afterEach(() => {
  cleanup()
  localStorage.clear()
})

const show = (signedIn) =>
  render(
    <MemoryRouter>
      <AuthContext.Provider value={{ signedIn, signOut() {}, startLogin() {} }}>
        <DeleteAccountPage />
      </AuthContext.Provider>
    </MemoryRouter>,
  )

describe('DeleteAccountPage', () => {
  it('is readable without signing in: steps, sign-in button, what is deleted and what stays, policy link', () => {
    show(false)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/delete/i)
    expect(screen.getByText('Open Privacy and your data.')).toBeTruthy()
    expect(screen.getByTestId('delpage-sign-in')).toBeTruthy()
    expect(screen.getByText('What we delete')).toBeTruthy()
    expect(screen.getByText('What stays')).toBeTruthy()
    expect(screen.getByTestId('delpage-privacy').getAttribute('href')).toBe('/privacy')
  })

  it('links a signed-in player to the delete button', () => {
    show(true)
    expect(screen.queryByTestId('delpage-sign-in')).toBeNull()
    expect(screen.getByTestId('delpage-to-delete').getAttribute('href')).toBe('/settings/privacy')
  })

  it('forgets the return wish when the player closes the sign-in sheet (Not now)', () => {
    show(false)
    fireEvent.click(screen.getByTestId('delpage-sign-in'))
    expect(localStorage.getItem('kcb-return-to')).not.toBeNull()
    fireEvent.click(screen.getByTestId('signin-not-now'))
    expect(localStorage.getItem('kcb-return-to')).toBeNull()
  })
})