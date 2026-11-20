import { useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'
import { t } from '../../i18n/index.js'
import { acceptUpdate, dismissUpdate, getNeedRefresh, subscribe } from '../../services/pwa/updateStore.js'

/** A quiet banner. It is not a dialog, takes no focus, and stays hidden while a level is open. */
export default function UpdatePrompt() {
  const needRefresh = useSyncExternalStore(subscribe, getNeedRefresh)
  const { pathname } = useLocation()
  if (!needRefresh || pathname.startsWith('/level/')) return null
  return (
    <div role="status" data-testid="update-prompt">
      <span>{t('pwa.updateReady')}</span>
      <button type="button" onClick={acceptUpdate} data-testid="update-reload">{t('pwa.reload')}</button>
      <button type="button" onClick={dismissUpdate}>{t('pwa.later')}</button>
    </div>
  )
}
