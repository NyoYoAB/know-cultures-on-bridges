import { registerSW } from 'virtual:pwa-register'
import { setUpdateReady } from './updateStore.js'

/** Register the service worker (production builds only). A new version waits for the player. */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const update = registerSW({
    onNeedRefresh() {
      setUpdateReady(() => update(true))
    },
  })
}
