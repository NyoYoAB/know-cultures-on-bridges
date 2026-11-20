import { describe, expect, it, vi } from 'vitest'
import { acceptUpdate, dismissUpdate, getNeedRefresh, setUpdateReady, subscribe } from './updateStore.js'

describe('updateStore', () => {
  it('signals an update and applies it only when accepted', () => {
    const apply = vi.fn()
    const listener = vi.fn()
    const off = subscribe(listener)
    setUpdateReady(apply)
    expect(getNeedRefresh()).toBe(true)
    expect(apply).not.toHaveBeenCalled()
    acceptUpdate()
    expect(apply).toHaveBeenCalledOnce()
    expect(getNeedRefresh()).toBe(false)
    off()
  })
  it('dismiss hides the prompt without applying', () => {
    const apply = vi.fn()
    setUpdateReady(apply)
    dismissUpdate()
    expect(getNeedRefresh()).toBe(false)
    expect(apply).not.toHaveBeenCalled()
  })
})
