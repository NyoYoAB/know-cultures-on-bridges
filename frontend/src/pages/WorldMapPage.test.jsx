// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../storage/index.js', () => ({
  loadSeenWorlds: vi.fn().mockResolvedValue(['w1']),
  saveSeenWorlds: vi.fn().mockResolvedValue(undefined),
}))

import WorldMapPage from './WorldMapPage.jsx'
import { ProgressContext } from '../context/progressContext.js'
import { allLevels } from '../services/content/levels.js'

afterEach(cleanup)

const levelsOfWorld1 = allLevels.filter((l) => l.world === 'w1').sort((a, b) => a.order - b.order)

/** Render the map for a player who finished the given levels, each with the given stars. */
const renderMap = (stars) => {
  const completed = new Set(Object.keys(stars))
  const value = { completed, bestStars: (id) => stars[id] ?? 0, ready: true, progress: { levels: {}, tutorialDone: true } }
  return render(
    <MemoryRouter>
      <ProgressContext.Provider value={value}>
        <WorldMapPage />
      </ProgressContext.Provider>
    </MemoryRouter>,
  )
}
const card = (id) => screen.getByTestId(`level-card-${id}`)

describe('world cards (S-49)', () => {
  const [l1, l2, l3, l4] = levelsOfWorld1.map((l) => l.id)

  it('a new player sees level 1 open with the Next pill, and the rest locked', () => {
    renderMap({})
    expect(card(l1).getAttribute('data-state')).toBe('open')
    expect(within(card(l1)).getByText('Next')).toBeTruthy()
    expect(card(l2).getAttribute('data-state')).toBe('locked')
    expect(card(l2).getAttribute('aria-disabled')).toBe('true')
    expect(within(card(l2)).queryByText('Next')).toBeNull()
    expect(card(l1).tagName).toBe('A')
    expect(card(l1).getAttribute('href')).toBe(`/level/${l1}`)
    expect(card(l2).tagName).toBe('BUTTON')
  })

  it('a finished level is done and shows its stars as text; the Next pill moves on', () => {
    renderMap({ [l1]: 3, [l2]: 1 })
    expect(card(l1).getAttribute('data-state')).toBe('done')
    expect(within(card(l1)).getByText('3 of 3 stars')).toBeTruthy()
    expect(within(card(l2)).getByText('1 of 3 stars')).toBeTruthy()
    expect(within(card(l1)).queryByText('Next')).toBeNull()
    expect(card(l3).getAttribute('data-state')).toBe('open')
    expect(within(card(l3)).getByText('Next')).toBeTruthy()
    expect(card(l4).getAttribute('data-state')).toBe('locked')
  })

  it('an open or locked card shows no stars', () => {
    renderMap({ [l1]: 2 })
    expect(within(card(l2)).queryByText(/of 3 stars/)).toBeNull()
    expect(within(card(l3)).queryByText(/of 3 stars/)).toBeNull()
  })

  it('exactly one card has the Next pill', () => {
    renderMap({ [l1]: 2 })
    expect(screen.getAllByText('Next')).toHaveLength(1)
  })
})
