import { AUTH_STORAGE_KEY, apiFetch, apiUrl, getErrorMessage } from '../../utils/api.js'
import { isNativeApp, openLoginPage } from '../../utils/native.js'
import { kvClearAll } from '../../storage/kv.js'

/**
 * Download the player's server data (GET /api/me/export).
 * @returns {Promise<{ ok: true, blob: Blob } | { ok: false, reason: 'auth' | 'error' }>}
 */
export async function exportMyData() {
  try {
    const res = await apiFetch(apiUrl('/api/me/export'))
    if (res.status === 401) return { ok: false, reason: 'auth' }
    if (!res.ok) return { ok: false, reason: 'error' }
    return { ok: true, blob: await res.blob() }
  } catch {
    return { ok: false, reason: 'error' }
  }
}

/**
 * Delete the account and all its server data (DELETE /api/me).
 * 204 means done. 409 apple_reconfirm_required means the player has an Apple identity and must sign in
 * with Apple again first (reason 'apple'). With skipApple the server deletes without revoking the Apple token.
 * @returns {Promise<{ ok: true } | { ok: false, reason: 'apple' | 'auth' | 'error' }>}
 */
export async function deleteMyAccount({ skipApple = false } = {}) {
  try {
    const body = skipApple ? { confirm: 'DELETE', appleRevocation: 'skipped' } : { confirm: 'DELETE' }
    const res = await apiFetch(apiUrl('/api/me'), {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.status === 204) return { ok: true }
    if (res.status === 401) return { ok: false, reason: 'auth' }
    if (res.status === 409 && (await getErrorMessage(res, '')) === 'apple_reconfirm_required') return { ok: false, reason: 'apple' }
    return { ok: false, reason: 'error' }
  } catch {
    return { ok: false, reason: 'error' }
  }
}

/**
 * Start the Apple re-confirm step: ask the server for the Apple page, then leave this page for it.
 * @returns {Promise<{ ok: true } | { ok: false, reason: 'not-needed' | 'auth' | 'rate-limited' | 'error' }>}
 */
export async function startAppleDeletion() {
  try {
    const res = await apiFetch(apiUrl('/api/me/delete/apple'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: 'DELETE', nonce: crypto.randomUUID(), platform: isNativeApp() ? 'native' : 'web' }),
    })
    if (res.status === 401) return { ok: false, reason: 'auth' }
    if (res.status === 429) return { ok: false, reason: 'rate-limited' }
    if (res.status === 409) return { ok: false, reason: 'not-needed' }
    if (!res.ok) return { ok: false, reason: 'error' }
    const { url } = await res.json()
    await openLoginPage(url)
    return { ok: true }
  } catch {
    return { ok: false, reason: 'error' }
  }
}

/** The return URL is not proof. Only a 401 from GET /api/me with the old token confirms the account is gone. */
export async function confirmAccountGone() {
  try {
    const res = await apiFetch(apiUrl('/api/me'))
    return res.status === 401
  } catch {
    return false
  }
}
/** Remove everything this app keeps on this device: progress, settings, choices, saved levels, sign-in token. */
export async function eraseLocalData() {
  await kvClearAll()
  for (const key of Object.keys(localStorage)) {
    if (key === AUTH_STORAGE_KEY || key.startsWith('kcb-')) localStorage.removeItem(key)
  }
}

/** Offer a Blob as a file download (web). */
export function saveBlobAsFile(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
