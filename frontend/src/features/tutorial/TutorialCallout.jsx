import { useEffect, useRef } from 'react'
import { t } from '../../i18n/index.js'
import { Button } from '../../components/ui/index.js'
import { TARGETS, needsConfirm } from './tutorialMachine.js'
import './tutorial.css'

/**
 * Guided step over the real level page (FR-12). It is not a dialog: the player can use the whole page.
 * Each step is announced (polite live region) and focus moves to the element that the step is about.
 * The target gets data-tutorial-target, which the stylesheet turns into a highlight (shape and outline, not colour only).
 */
export default function TutorialCallout({ step, onNext, onSkip }) {
  const boxRef = useRef(null)

  useEffect(() => {
    let target = null
    let done = false
    const apply = () => {
      const el = document.querySelector(`[data-testid="${TARGETS[step]}"]`)
      if (!el) return false
      target = el
      el.setAttribute('data-tutorial-target', 'true')
      // The crossing map is not a control, so the callout itself takes focus on that step.
      const focusable = el.matches('button, [tabindex]') ? el : el.querySelector('[role="radio"][tabindex="0"], button')
      ;(focusable ?? boxRef.current)?.focus()
      return true
    }
    // The sentence is drawn on the scene a moment after the page opens, so wait for the target when it is not there yet.
    let observer = null
    if (!apply()) {
      boxRef.current?.focus()
      observer = new MutationObserver(() => {
        if (!done && apply()) observer.disconnect()
      })
      observer.observe(document.body, { childList: true, subtree: true })
    }
    return () => {
      done = true
      observer?.disconnect()
      target?.removeAttribute('data-tutorial-target')
    }
  }, [step])

  return (
    <aside ref={boxRef} tabIndex={-1} className="kc-tutorial" aria-label={t('tutorial.label')} data-testid="tutorial-callout" data-step={step}>
      <div role="status" aria-live="polite" aria-atomic="true">
        <p className="kc-tutorial__count">{t('tutorial.stepOf', { n: ['select', 'choose', 'cross', 'hint'].indexOf(step) + 1, total: 4 })}</p>
        <p className="kc-tutorial__text">{t('tutorial.' + step)}</p>
      </div>
      <div className="kc-tutorial__actions">
        {needsConfirm(step) && (
          <Button variant="primary" onClick={onNext} data-testid="tutorial-next">
            {t('tutorial.gotIt')}
          </Button>
        )}
        <Button variant="secondary" onClick={onSkip} data-testid="tutorial-skip">
          {t('tutorial.skip')}
        </Button>
      </div>
    </aside>
  )
}
