import { describe, expect, it, vi } from 'vitest'
import { createDiagnostics } from './diagnostics.js'

const make = () => {
  const send = vi.fn().mockResolvedValue()
  return { send, d: createDiagnostics({ send, appVersion: '1.0.0' }) }
}

describe('diagnostics', () => {
  it('sends nothing while it is off (the default)', async () => {
    const { d, send } = make()
    d.track('level_start', 'w1-l01')
    d.reportError(new Error('x'))
    await d.flush()
    expect(send).not.toHaveBeenCalled()
  })

  it('batches allowed events and sends only allow-listed ones', async () => {
    const { d, send } = make()
    d.setEnabled(true)
    d.track('level_start', 'w1-l01')
    d.track('page_view')
    d.track('hint_used', 'w1-l01')
    await d.flush()
    expect(send).toHaveBeenCalledWith('/api/diagnostics/events', { events: [{ name: 'level_start', levelId: 'w1-l01' }, { name: 'hint_used', levelId: 'w1-l01' }] })
    await d.flush()
    expect(send).toHaveBeenCalledTimes(1)
  })

  it('turning it off drops what waits', async () => {
    const { d, send } = make()
    d.setEnabled(true)
    d.track('level_start', 'w1-l01')
    d.setEnabled(false)
    d.setEnabled(true)
    await d.flush()
    expect(send).not.toHaveBeenCalled()
  })

  it('sends a cleaned error report, at most 5 per session', async () => {
    const { d, send } = make()
    d.setEnabled(true)
    for (let i = 0; i < 8; i++) await d.reportError(new Error('boom https://a.example/x?token=1'))
    expect(send).toHaveBeenCalledTimes(5)
    expect(send.mock.calls[0][1]).toMatchObject({ message: 'boom https://a.example/x', appVersion: '1.0.0', platform: 'web' })
  })

  it('a failed send does not throw', async () => {
    const send = vi.fn().mockRejectedValue(new Error('offline'))
    const d = createDiagnostics({ send })
    d.setEnabled(true)
    d.track('level_start', 'w1-l01')
    await expect(d.flush()).resolves.toBeUndefined()
  })
})
