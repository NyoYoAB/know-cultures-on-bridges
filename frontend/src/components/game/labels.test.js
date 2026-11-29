import { describe, expect, it } from 'vitest'
import { blankLabel, feedbackText, mapLabel, nextFocusIndex, optionIndexFromKey, parseSentence, starsLabel } from './labels.js'

describe('parseSentence', () => {
  it('splits text and blanks in order', () => {
    expect(parseSentence('I drink {b1} today, and {b2}.')).toEqual([
      { type: 'text', value: 'I drink ' },
      { type: 'blank', id: 'b1' },
      { type: 'text', value: ' today, and ' },
      { type: 'blank', id: 'b2' },
      { type: 'text', value: '.' },
    ])
  })
  it('handles a blank at the start or end and text without blanks', () => {
    expect(parseSentence('{b1} is here')[0]).toEqual({ type: 'blank', id: 'b1' })
    expect(parseSentence('Go to {b9}').at(-1)).toEqual({ type: 'blank', id: 'b9' })
    expect(parseSentence('No blanks.')).toEqual([{ type: 'text', value: 'No blanks.' }])
    expect(parseSentence('')).toEqual([])
  })
})

describe('blankLabel', () => {
  it('matches the form in the architecture', () => {
    expect(blankLabel({ n: 2, of: 5, length: 6, letters: ['', '', 'r', '', '', ''] })).toBe('Blank 2 of 5, 6 letters, letter R in position 3')
  })
  it('lists several known letters and the crossing blanks', () => {
    expect(blankLabel({ n: 2, of: 5, length: 6, letters: ['', '', 'r', '', 'e', ''], crossesWith: [3] })).toBe('Blank 2 of 5, 6 letters, letters R in position 3 and E in position 5, crossing with blank 3')
    expect(blankLabel({ n: 1, of: 3, length: 4, letters: ['a', '', 'b', 'c'] })).toContain('A in position 1, B in position 3 and C in position 4')
  })
  it('says empty when no letter is known, and singular for one letter', () => {
    expect(blankLabel({ n: 1, of: 3, length: 4, letters: ['', '', '', ''] })).toBe('Blank 1 of 3, 4 letters, empty')
    expect(blankLabel({ n: 1, of: 1, length: 1 })).toBe('Blank 1 of 1, 1 letter, empty')
  })
  it('names the answer once filled', () => {
    expect(blankLabel({ n: 3, of: 5, length: 5, filledWord: 'river' })).toBe('Blank 3 of 5, filled: river')
  })
})

describe('texts for assistive technology', () => {
  it('stars', () => {
    expect(starsLabel(2)).toBe('2 of 3 stars')
    expect(starsLabel(1, 1)).toBe('1 of 1 star')
  })
  it('crossing map summary', () => {
    expect(mapLabel({ rows: 5, cols: 6, filled: 1, crossings: 1 })).toBe('Crossing map, 5 rows by 6 columns, 1 letter placed, 1 crossing')
    expect(mapLabel({ rows: 5, cols: 6, filled: 9, crossings: 3 })).toContain('9 letters placed, 3 crossings')
  })
  it('feedback lines', () => {
    expect(feedbackText({ kind: 'correct', blanksLeft: 3 })).toBe('Correct. 3 blanks left.')
    expect(feedbackText({ kind: 'correct', blanksLeft: 1 })).toBe('Correct. 1 blank left.')
    expect(feedbackText({ kind: 'correct', blanksLeft: 0 })).toBe('Correct. The bridge is complete.')
    expect(feedbackText({ kind: 'wrong', word: 'rice', explanation: 'Rice is a food, not a drink.' })).toBe('Not this one: rice. Rice is a food, not a drink.')
    expect(feedbackText({ kind: 'wrong' })).toBe('Not this one. Try another word.')
    expect(feedbackText({ kind: 'other' })).toBe('')
  })
})

describe('keys', () => {
  it('moves focus with arrows, wraps round, and supports Home and End', () => {
    expect(nextFocusIndex(0, 'ArrowRight', 4)).toBe(1)
    expect(nextFocusIndex(3, 'ArrowRight', 4)).toBe(0)
    expect(nextFocusIndex(0, 'ArrowLeft', 4)).toBe(3)
    expect(nextFocusIndex(2, 'ArrowDown', 3)).toBe(0)
    expect(nextFocusIndex(2, 'ArrowUp', 3)).toBe(1)
    expect(nextFocusIndex(2, 'Home', 4)).toBe(0)
    expect(nextFocusIndex(0, 'End', 4)).toBe(3)
  })
  it('ignores other keys and empty groups', () => {
    expect(nextFocusIndex(0, 'Enter', 4)).toBe(null)
    expect(nextFocusIndex(0, 'ArrowRight', 0)).toBe(null)
  })
  it('maps number keys 1 to 4 to option indexes', () => {
    expect(optionIndexFromKey('1', 4)).toBe(0)
    expect(optionIndexFromKey('4', 4)).toBe(3)
    expect(optionIndexFromKey('4', 3)).toBe(null)
    expect(optionIndexFromKey('0', 4)).toBe(null)
    expect(optionIndexFromKey('a', 4)).toBe(null)
  })
})
