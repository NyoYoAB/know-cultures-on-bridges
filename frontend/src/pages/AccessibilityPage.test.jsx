// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AccessibilityPage from './AccessibilityPage.jsx'

afterEach(cleanup)

describe('AccessibilityPage', () => {
  it('states the target, the known limits, the date and the owner contact marker', () => {
    render(
      <MemoryRouter>
        <AccessibilityPage />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/accessibility/i)
    expect(screen.getByText(/We aim for WCAG 2\.2 level AA/)).toBeTruthy()
    expect(screen.getByText('Known limits')).toBeTruthy()
    expect(screen.getByText(/24 November 2026/)).toBeTruthy()
    expect(screen.getByText(/TODO\(owner\): contact email/)).toBeTruthy()
  })
})
