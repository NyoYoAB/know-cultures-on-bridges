import { get, set, del } from 'idb-keyval'

// Local store on the device (ADR-0004). Keys carry the prefix "kcb:".
// If IndexedDB is not available (private mode, tests), an in-memory map is used.
const PREFIX = 'kcb:'
const memory = new Map()
let useMemory = false

export async function kvGet(key) {
  if (!useMemory) {
    try {
      return await get(PREFIX + key)
    } catch {
      useMemory = true
    }
  }
  return memory.get(PREFIX + key)
}

/** Returns true when the value was saved on the device, false when only kept in memory. */
export async function kvSet(key, value) {
  memory.set(PREFIX + key, value)
  if (useMemory) return false
  try {
    await set(PREFIX + key, value)
    return true
  } catch {
    useMemory = true
    return false
  }
}

export async function kvDel(key) {
  memory.delete(PREFIX + key)
  if (!useMemory) {
    try {
      await del(PREFIX + key)
    } catch {
      useMemory = true
    }
  }
}
