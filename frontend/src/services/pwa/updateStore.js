// Tiny store: is a new app version waiting? Kept free of the service worker so it is easy to test.
let needRefresh = false
let applyUpdate = null
const listeners = new Set()

function emit() {
  listeners.forEach((l) => l())
}

export function setUpdateReady(apply) {
  needRefresh = true
  applyUpdate = apply
  emit()
}

export function dismissUpdate() {
  needRefresh = false
  emit()
}

export function acceptUpdate() {
  const apply = applyUpdate
  needRefresh = false
  emit()
  apply?.()
}

export const getNeedRefresh = () => needRefresh

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
