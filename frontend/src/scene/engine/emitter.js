// Tiny event emitter for engine events (anchors, quality). No dependency.
export function createEmitter() {
  const handlers = new Set()
  return {
    on(fn) {
      handlers.add(fn)
      return () => handlers.delete(fn)
    },
    emit(...args) {
      for (const fn of [...handlers]) fn(...args)
    },
    get size() {
      return handlers.size
    },
  }
}
