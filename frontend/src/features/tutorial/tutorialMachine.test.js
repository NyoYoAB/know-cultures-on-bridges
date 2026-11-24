import { describe, expect, it } from 'vitest'
import { initialTutorial, needsConfirm, shouldRunTutorial, tutorialReducer } from './tutorialMachine.js'

const run = (s, ...actions) => actions.reduce(tutorialReducer, s)

describe('tutorialReducer', () => {
  it('goes select, choose, cross, hint, done', () => {
    let s = initialTutorial
    s = run(s, { type: 'selected' })
    expect(s.step).toBe('choose')
    s = run(s, { type: 'answered', outcome: 'correct' })
    expect(s.step).toBe('cross')
    s = run(s, { type: 'next' })
    expect(s.step).toBe('hint')
    s = run(s, { type: 'next' })
    expect(s).toEqual({ step: null, finished: true })
  })

  it('a wrong answer keeps the choose step', () => {
    const s = run(initialTutorial, { type: 'selected' }, { type: 'answered', outcome: 'wrong' })
    expect(s.step).toBe('choose')
  })

  it('next does not skip the steps that wait for the player', () => {
    expect(run(initialTutorial, { type: 'next' }).step).toBe('select')
    expect(run(initialTutorial, { type: 'selected' }, { type: 'next' }).step).toBe('choose')
  })

  it('a right answer in the select step jumps to cross', () => {
    expect(run(initialTutorial, { type: 'answered', outcome: 'correct' }).step).toBe('cross')
  })

  it('skip ends it at once and a finished tutorial stays finished', () => {
    const s = run(initialTutorial, { type: 'skip' })
    expect(s.finished).toBe(true)
    expect(run(s, { type: 'selected' })).toBe(s)
  })

  it('confirm steps and the first-level rule', () => {
    expect(needsConfirm('cross')).toBe(true)
    expect(needsConfirm('choose')).toBe(false)
    expect(shouldRunTutorial({ isFirstLevel: true, tutorialDone: false, replay: false })).toBe(true)
    expect(shouldRunTutorial({ isFirstLevel: true, tutorialDone: true, replay: false })).toBe(false)
    expect(shouldRunTutorial({ isFirstLevel: true, tutorialDone: true, replay: true })).toBe(true)
    expect(shouldRunTutorial({ isFirstLevel: false, tutorialDone: false, replay: false })).toBe(false)
  })
})
