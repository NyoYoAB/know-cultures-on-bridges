import { describe, expect, it } from 'vitest'
import { BRIDGE_ENGINE_TYPE, BRIDGE_TYPES, engineBridgeType } from './bridges.js'

describe('bridge id map', () => {
  it('maps every bible bridge id to a type the engine can draw', () => {
    for (const [id, type] of Object.entries(BRIDGE_ENGINE_TYPE)) expect(BRIDGE_TYPES, id).toContain(type)
  })
  it('passes engine types through (including the bible ids that have their own look) and returns null for unknown ids', () => {
    expect(engineBridgeType('moon-arch')).toBe('moon-arch')
    expect(engineBridgeType('rope')).toBe('rope')
    expect(engineBridgeType('nope-bridge')).toBeNull()
    expect(engineBridgeType('toString')).toBeNull()
  })
})
