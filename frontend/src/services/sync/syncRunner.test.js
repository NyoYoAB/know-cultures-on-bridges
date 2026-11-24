import { describe, expect, it, vi } from 'vitest'
import { backoffDelay } from './backoff.js'
import { StopSync, createSyncRunner } from './syncRunner.js'

const flush = () => new Promise((r) => setTimeout(r, 0))

describe('backoffDelay', () => {
  it('doubles up to 5 minutes, with spread up to 25 percent', () => {
    expect(backoffDelay(0, () => 0)).toBe(2000)
    expect(backoffDelay(1, () => 0)).toBe(4000)
    expect(backoffDelay(3, () => 1)).toBe(20000)
    expect(backoffDelay(30, () => 0)).toBe(300000)
  })
})

describe('createSyncRunner', () => {
  it('runs once, and once more when triggered during a run', async () => {
    let release
    const run = vi.fn(() => new Promise((r) => (release = r)))
    const s = createSyncRunner({ run })
    s.trigger()
    s.trigger()
    s.trigger()
    expect(run).toHaveBeenCalledTimes(1)
    release()
    await flush()
    expect(run).toHaveBeenCalledTimes(2)
    release()
    await flush()
    expect(run).toHaveBeenCalledTimes(2)
  })

  it('retries after a failure with the backoff delay', async () => {
    const run = vi.fn().mockRejectedValueOnce(new Error('network')).mockResolvedValue()
    const schedule = vi.fn((fn) => {
      schedule.fn = fn
      return 1
    })
    const s = createSyncRunner({ run, schedule, cancel: vi.fn(), delay: (a) => 1000 * (a + 1) })
    s.trigger()
    await flush()
    expect(schedule).toHaveBeenCalledWith(expect.any(Function), 1000)
    schedule.fn()
    await flush()
    expect(run).toHaveBeenCalledTimes(2)
  })

  it('a trigger while waiting retries at once and cancels the timer', async () => {
    const run = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue()
    const cancel = vi.fn()
    const s = createSyncRunner({ run, schedule: () => 7, cancel, delay: () => 1000 })
    s.trigger()
    await flush()
    s.trigger()
    await flush()
    expect(cancel).toHaveBeenCalledWith(7)
    expect(run).toHaveBeenCalledTimes(2)
  })

  it('does not retry after StopSync or stop()', async () => {
    const schedule = vi.fn()
    const s = createSyncRunner({ run: () => Promise.reject(new StopSync()), schedule })
    s.trigger()
    await flush()
    expect(schedule).not.toHaveBeenCalled()
    const run = vi.fn().mockResolvedValue()
    const s2 = createSyncRunner({ run })
    s2.stop()
    s2.trigger()
    expect(run).not.toHaveBeenCalled()
  })
})
