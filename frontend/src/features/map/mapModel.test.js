import { describe, expect, it } from 'vitest'
import { buildMap } from './mapModel.js'

const lv = (world, order) => ({ id: `${world}-l${String(order).padStart(2, '0')}`, world, order, title: `${world} level ${order}` })
const levels = [lv('w1', 1), lv('w1', 2), lv('w1', 3), lv('w2', 1), lv('w2', 2)]
const stars = (m) => (id) => m[id] ?? 0

describe('buildMap', () => {
  it('opens only the first level for a new player', () => {
    const { worlds, next } = buildMap(levels, new Set(), stars({}))
    expect(worlds).toHaveLength(5)
    expect(worlds[0].levels.map((l) => l.state)).toEqual(['open', 'locked', 'locked'])
    expect(worlds[1].unlocked).toBe(false)
    expect(next).toBe('w1-l01')
  })

  it('says which level to finish first', () => {
    const { worlds } = buildMap(levels, new Set(), stars({}))
    expect(worlds[0].levels[1].blockedBy).toBe('w1 level 1')
    expect(worlds[0].levels[0].blockedBy).toBeNull()
  })

  it('unlocks the next world when the last level of a world is complete', () => {
    const done = new Set(['w1-l01', 'w1-l02', 'w1-l03'])
    const { worlds, next } = buildMap(levels, done, stars({ 'w1-l03': 3 }))
    expect(worlds[0].doneCount).toBe(3)
    expect(worlds[0].levels[2]).toMatchObject({ state: 'done', stars: 3 })
    expect(worlds[1].unlocked).toBe(true)
    expect(worlds[1].levels[0].state).toBe('open')
    expect(next).toBe('w2-l01')
  })

  it('marks worlds without levels as coming soon and handles all done', () => {
    const { worlds, next } = buildMap(levels, new Set(levels.map((l) => l.id)), stars({}))
    expect(worlds[2].comingSoon).toBe(true)
    expect(next).toBeNull()
  })
})
