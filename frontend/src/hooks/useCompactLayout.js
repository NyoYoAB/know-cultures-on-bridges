import { useSyncExternalStore } from 'react'

const QUERY = '(max-height: 820px)'

const subscribe = (cb) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/** True when the window is short (about 800 px or less, or a phone in landscape): the puzzle uses the compact layout. */
export function useCompactLayout() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
}
