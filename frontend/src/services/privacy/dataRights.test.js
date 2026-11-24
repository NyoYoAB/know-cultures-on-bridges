// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../utils/native.js', () => ({ isNativeApp: vi.fn(() => false), openLoginPage: vi.fn(async () => {}) }))

import { isNativeApp, openLoginPage } from '../../utils/native.js'
import { confirmAccountGone, deleteMyAccount, startAppleDeletion } from './dataRights.js'

const reply = (status, body) => new Response(body === undefined ? null : JSON.stringify(body), { status })

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn())
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('deleteMyAccount', () => {
  it('is done on 204 and sends only the confirm word', async () => {
    fetch.mockResolvedValue(reply(204))
    expect(await deleteMyAccount()).toEqual({ ok: true })
    const [, init] = fetch.mock.calls[0]
    expect(init.method).toBe('DELETE')
    expect(JSON.parse(init.body)).toEqual({ confirm: 'DELETE' })
  })

  it('answers reason apple on 409 apple_reconfirm_required (not an error)', async () => {
    fetch.mockResolvedValue(reply(409, { detail: 'apple_reconfirm_required' }))
    expect(await deleteMyAccount()).toEqual({ ok: false, reason: 'apple' })
  })

  it('treats another 409 as an error', async () => {
    fetch.mockResolvedValue(reply(409, { detail: 'other' }))
    expect(await deleteMyAccount()).toEqual({ ok: false, reason: 'error' })
  })

  it('sends appleRevocation skipped for "Delete without Apple"', async () => {
    fetch.mockResolvedValue(reply(204))
    expect(await deleteMyAccount({ skipApple: true })).toEqual({ ok: true })
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ confirm: 'DELETE', appleRevocation: 'skipped' })
  })

  it('maps 401 to auth and a network failure to error', async () => {
    fetch.mockResolvedValueOnce(reply(401))
    expect(await deleteMyAccount()).toEqual({ ok: false, reason: 'auth' })
    fetch.mockRejectedValueOnce(new TypeError('offline'))
    expect(await deleteMyAccount()).toEqual({ ok: false, reason: 'error' })
  })
})

describe('startAppleDeletion', () => {
  it('posts a valid nonce and platform, then opens the returned url', async () => {
    fetch.mockResolvedValue(reply(200, { url: 'https://x.test/api/auth/apple/delete?ticket=t' }))
    expect(await startAppleDeletion()).toEqual({ ok: true })
    const [url, init] = fetch.mock.calls[0]
    expect(url).toContain('/api/me/delete/apple')
    const body = JSON.parse(init.body)
    expect(body.confirm).toBe('DELETE')
    expect(body.platform).toBe('web')
    expect(body.nonce).toMatch(/^[A-Za-z0-9-]{16,64}$/)
    expect(openLoginPage).toHaveBeenCalledWith('https://x.test/api/auth/apple/delete?ticket=t')
  })

  it('sends platform native in the app', async () => {
    isNativeApp.mockReturnValue(true)
    fetch.mockResolvedValue(reply(200, { url: 'https://x.test/u' }))
    await startAppleDeletion()
    expect(JSON.parse(fetch.mock.calls[0][1].body).platform).toBe('native')
    isNativeApp.mockReturnValue(false)
  })

  it('maps 409 to not-needed, 429 to rate-limited, and does not open a page', async () => {
    fetch.mockResolvedValueOnce(reply(409, { detail: 'apple_reconfirm_not_needed' }))
    expect(await startAppleDeletion()).toEqual({ ok: false, reason: 'not-needed' })
    fetch.mockResolvedValueOnce(reply(429))
    expect(await startAppleDeletion()).toEqual({ ok: false, reason: 'rate-limited' })
    expect(openLoginPage).not.toHaveBeenCalled()
  })
})

describe('confirmAccountGone', () => {
  it('is true only for a 401 from GET /api/me', async () => {
    fetch.mockResolvedValueOnce(reply(401))
    expect(await confirmAccountGone()).toBe(true)
    fetch.mockResolvedValueOnce(reply(200, {}))
    expect(await confirmAccountGone()).toBe(false)
    fetch.mockRejectedValueOnce(new TypeError('offline'))
    expect(await confirmAccountGone()).toBe(false)
  })
})
