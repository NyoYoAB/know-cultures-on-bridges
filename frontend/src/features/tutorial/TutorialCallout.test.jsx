// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import TutorialCallout from './TutorialCallout.jsx'

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
})

function addTarget(testId) {
  const button = document.createElement('button')
  button.dataset.testid = testId
  document.body.appendChild(button)
  return button
}

describe('TutorialCallout focus', () => {
  it('moves focus to the target and marks it when the target is already on the page', () => {
    const blank = addTarget('blank-1')
    render(<TutorialCallout step="select" onNext={() => {}} onSkip={() => {}} />)
    expect(document.activeElement).toBe(blank)
    expect(blank.getAttribute('data-tutorial-target')).toBe('true')
  })

  it('waits for the target when the sentence is drawn a moment later (step 1)', async () => {
    const { getByTestId } = render(<TutorialCallout step="select" onNext={() => {}} onSkip={() => {}} />)
    // The scene draws the sentence after the step has started: focus rests on the callout for now.
    expect(document.activeElement).toBe(getByTestId('tutorial-callout'))
    const blank = addTarget('blank-1')
    await waitFor(() => expect(document.activeElement).toBe(blank))
    expect(blank.getAttribute('data-tutorial-target')).toBe('true')
  })

  it('removes the highlight when the step ends', () => {
    const blank = addTarget('blank-1')
    const { unmount } = render(<TutorialCallout step="select" onNext={() => {}} onSkip={() => {}} />)
    unmount()
    expect(blank.hasAttribute('data-tutorial-target')).toBe(false)
  })

  it('announces the step in a polite live region and offers Skip', () => {
    const { getByTestId, container } = render(<TutorialCallout step="choose" onNext={() => {}} onSkip={() => {}} />)
    expect(container.querySelector('[role="status"][aria-live="polite"]')).not.toBeNull()
    expect(getByTestId('tutorial-skip')).toBeTruthy()
  })
})
