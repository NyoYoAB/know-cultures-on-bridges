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
