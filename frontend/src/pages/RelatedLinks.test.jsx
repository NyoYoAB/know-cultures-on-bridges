// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import PrivacyPage from './PrivacyPage.jsx'
import LegalPage from './LegalPage.jsx'

afterEach(cleanup)

describe.each([
  ['PrivacyPage', PrivacyPage],
  ['LegalPage', LegalPage],
])('%s', (_name, Page) => {
  it('links to the deletion page and the accessibility statement', () => {
    render(
      <MemoryRouter>
        <Page />
      </MemoryRouter>,
    )
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toContain('/delete-account')
    expect(hrefs).toContain('/accessibility')
  })
})
