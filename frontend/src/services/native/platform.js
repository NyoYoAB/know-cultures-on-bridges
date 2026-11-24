import { Capacitor } from '@capacitor/core'

export const isNativeApp = () => Capacitor.isNativePlatform()
export const isAndroidApp = () => isNativeApp() && Capacitor.getPlatform() === 'android'

/** Vibrate on success in the store apps. Does nothing on the web or when the player turned haptics off. */
export async function haptic(enabled, kind = 'success') {
  if (!enabled || !isNativeApp()) return
  try {
    const { Haptics, NotificationType } = await import('@capacitor/haptics')
    await Haptics.notification({ type: kind === 'success' ? NotificationType.Success : NotificationType.Warning })
  } catch {
    // Haptics are a nicety; ignore a missing plugin.
  }
}

/** Open a login page. On the web the page itself navigates; in the app the system browser opens (OAuth must not run in the web view). */
export async function openLoginPage(url) {
  if (!isNativeApp()) {
    window.location.assign(url)
    return
  }
  const { Browser } = await import('@capacitor/browser')
  await Browser.open({ url })
}

/** Listen for the deep link that returns from the system browser. Returns a function that stops listening. */
export function onDeepLink(callback) {
  if (!isNativeApp()) return () => {}
  let handle = null
  let stopped = false
  import('@capacitor/app').then(async ({ App }) => {
    const h = await App.addListener('appUrlOpen', ({ url }) => callback(url))
    if (stopped) h.remove()
    else handle = h
  })
  return () => {
    stopped = true
    handle?.remove()
  }
}

export async function closeLoginPage() {
  if (!isNativeApp()) return
  try {
    const { Browser } = await import('@capacitor/browser')
    await Browser.close()
  } catch {
    // The browser may already be closed.
  }
}
