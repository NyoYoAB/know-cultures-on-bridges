// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import PrivacyPage from './PrivacyPage.jsx'
import LegalPage from './LegalPage.jsx'

afterEach(cleanup)
const hrefs = () => [...document.querySelectorAll('a')].map((a) => a.getAttribute('href'))

describe('privacy and terms pages (S-51)', () => {
  it('shows the privacy policy with a table, without source notes, and links to the related pages', () => {
    render(<MemoryRouter><PrivacyPage /></MemoryRouter>)
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy Policy' })).toBeTruthy()
    expect(document.querySelectorAll('table').length).toBeGreaterThan(0)
    expect(document.body.textContent).not.toContain('Source of facts')
    expect(hrefs()).toEqual(expect.arrayContaining(['/delete-account', '/accessibility']))
  })
  it('shows the terms and turns the link to the policy into the /privacy route', () => {
    render(<MemoryRouter><LegalPage /></MemoryRouter>)
    expect(screen.getByRole('heading', { level: 1, name: 'Terms of Use' })).toBeTruthy()
    expect(hrefs()).toEqual(expect.arrayContaining(['/privacy', '/delete-account', '/accessibility']))
  })
})
