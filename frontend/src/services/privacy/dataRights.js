import { AUTH_STORAGE_KEY, apiFetch, apiUrl } from '../../utils/api.js'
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

/** Delete the account and all its server data (DELETE /api/me). 204 means done. */
export async function deleteMyAccount() {
  try {
    const res = await apiFetch(apiUrl('/api/me'), {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: 'DELETE' }),
    })
    if (res.status === 204) return { ok: true }
    return { ok: false, reason: res.status === 401 ? 'auth' : 'error' }
  } catch {
    return { ok: false, reason: 'error' }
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
