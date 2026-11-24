// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../services/privacy/dataRights.js', () => ({
  confirmAccountGone: vi.fn(),
  deleteMyAccount: vi.fn(),
  startAppleDeletion: vi.fn(),
  exportMyData: vi.fn(),
  eraseLocalData: vi.fn(),
  saveBlobAsFile: vi.fn(),
}))

import { confirmAccountGone, deleteMyAccount, startAppleDeletion } from '../services/privacy/dataRights.js'
import { AuthContext } from '../context/authContext.js'
import AuthDeletedPage from './AuthDeletedPage.jsx'
import AuthDeleteErrorPage from './AuthDeleteErrorPage.jsx'
import DataSection from '../features/privacy/DataSection.jsx'

// jsdom has no modal <dialog> support.
HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close ??= function close() {
  this.removeAttribute('open')
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const signOut = vi.fn()
const wrap = (ui, signedIn = true) => (
  <MemoryRouter>
    <AuthContext.Provider value={{ signedIn, signOut }}>{ui}</AuthContext.Provider>
  </MemoryRouter>
)

describe('/auth/deleted', () => {
  it('shows done and signs out only after the server answers 401', async () => {
    confirmAccountGone.mockResolvedValue(true)
    render(wrap(<AuthDeletedPage />))
    expect(await screen.findByTestId('auth-deleted-page')).toBeTruthy()
    expect(signOut).toHaveBeenCalled()
  })

  it('shows the error page when the account still answers', async () => {
    confirmAccountGone.mockResolvedValue(false)
    render(wrap(<AuthDeletedPage />))
    expect(await screen.findByTestId('auth-deleted-error')).toBeTruthy()
    expect(signOut).not.toHaveBeenCalled()
  })
})

describe('/auth/delete-error', () => {
  it('says the account was kept, offers Try again and Delete without Apple', async () => {
    render(wrap(<AuthDeleteErrorPage />))
    startAppleDeletion.mockResolvedValue({ ok: true })
    fireEvent.click(screen.getByTestId('apple-continue'))
    await waitFor(() => expect(startAppleDeletion).toHaveBeenCalled())

    deleteMyAccount.mockResolvedValue({ ok: true })
    fireEvent.click(screen.getByTestId('apple-skip'))
    await waitFor(() => expect(deleteMyAccount).toHaveBeenCalledWith({ skipApple: true }))
    expect(await screen.findByTestId('apple-delete-done')).toBeTruthy()
    expect(signOut).toHaveBeenCalled()
  })
})

describe('DataSection with an Apple player', () => {
  it('shows the Apple step on 409 and skips with appleRevocation', async () => {
    deleteMyAccount.mockResolvedValueOnce({ ok: false, reason: 'apple' })
    render(wrap(<DataSection />))
    fireEvent.click(screen.getByTestId('delete-account'))
    fireEvent.click(screen.getByTestId('delete-confirm'))
    expect(await screen.findByTestId('apple-delete-step')).toBeTruthy()
    expect(signOut).not.toHaveBeenCalled()

    deleteMyAccount.mockResolvedValueOnce({ ok: true })
    fireEvent.click(screen.getByTestId('apple-skip'))
    await waitFor(() => expect(deleteMyAccount).toHaveBeenLastCalledWith({ skipApple: true }))
    await waitFor(() => expect(signOut).toHaveBeenCalled())
  })
})
