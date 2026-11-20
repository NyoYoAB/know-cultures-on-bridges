import { describe, expect, it } from 'vitest'
import { config } from './config.js'

describe('config', () => {
  it('has an API base URL and the app name', () => {
    expect(config.api.baseUrl).toMatch(/^https?:\/\//)
    expect(config.ui.appName).toBe('Know Cultures on Bridges')
  })
})
