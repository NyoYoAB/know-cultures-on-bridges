import { apiUrl } from '../../utils/api.js'
import { isNativeApp, isAndroidApp } from '../native/platform.js'
import { createDiagnostics } from './diagnostics.js'

// One shared instance. It sends plain JSON with no Authorization header and no cookies (ADR-0008).
export const diagnostics = createDiagnostics({
  appVersion: import.meta.env.VITE_APP_VERSION || 'dev',
  platform: isAndroidApp() ? 'android' : isNativeApp() ? 'ios' : 'web',
  send: (path, body) =>
    fetch(apiUrl(path), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'omit', keepalive: true }),
})
