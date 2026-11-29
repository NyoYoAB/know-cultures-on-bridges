import { useEffect, useState } from 'react'
import { Button, ToastRegion, useToasts } from '../ui/index.js'
import { ChoiceTray, CrossingMap, Feedback, HintButton, ResultScreen, SentenceBlanks, feedbackText } from './index.js'

const WORLDS = ['w1', 'w2', 'w3', 'w4', 'w5']

// Fake level data in the shapes the components expect. The real page (S-24) builds these from the game core.
const SENTENCE = { id: 's1', text: 'Every morning I {b1} a cup of {b2} before I walk to {b3}.' }
const BLANKS0 = [
  { id: 'b1', n: 1, of: 3, length: 5, letters: ['', '', '', '', ''], crossings: [2], crossesWith: [2], status: 'empty' },
  { id: 'b2', n: 2, of: 3, length: 3, letters: ['', 'e', ''], crossings: [1], crossesWith: [1], status: 'empty' },
  { id: 'b3', n: 3, of: 3, length: 6, letters: ['', '', '', '', '', ''], crossings: [], status: 'empty' },
]
const CELLS = [
  { row: 0, col: 1, letter: '', crossing: false, blankIds: ['b1'] },
  { row: 1, col: 1, letter: '', crossing: false, blankIds: ['b1'] },
  { row: 2, col: 1, letter: 'e', crossing: true, blankIds: ['b1', 'b2'] },
  { row: 3, col: 1, letter: '', crossing: false, blankIds: ['b1'] },
  { row: 2, col: 0, letter: '', crossing: false, blankIds: ['b2'] },
  { row: 2, col: 2, letter: '', crossing: false, blankIds: ['b2'] },
  { row: 4, col: 0, letter: 'b', crossing: false, blankIds: ['b3'] },
  { row: 4, col: 1, letter: 'r', crossing: false, blankIds: ['b3'] },
]
const OPTIONS = ['drink', 'eat', 'read', 'sing']

/**
 * Development page: every puzzle component and state with fake data (a gallery for the test engineer).
 * Mount on a dev-only route (for example /dev/puzzle).
 */
export default function PuzzleDemo() {
  const [world, setWorld] = useState('w1')
  const [active, setActive] = useState('b1')
  const [blanks, setBlanks] = useState(BLANKS0)
  const [chosen, setChosen] = useState(null)
  const [result, setResult] = useState(null)
  const [removed, setRemoved] = useState([])
  const [feedback, setFeedback] = useState({ kind: null, text: '' })
  const [hints, setHints] = useState(2)
  const [showResult, setShowResult] = useState(false)
  const [glow, setGlow] = useState([])
  const { toasts, push, dismiss } = useToasts()

  useEffect(() => {
    document.documentElement.dataset.world = world
  }, [world])

  function choose(word) {
    setChosen(word)
    if (word === 'drink') {
      setResult('correct')
      setBlanks((bs) => bs.map((b) => (b.id === 'b1' ? { ...b, filledWord: 'drink', status: 'filled' } : b)))
      setFeedback({ kind: 'correct', text: feedbackText({ kind: 'correct', blanksLeft: 2 }) })
      setActive('b2')
    } else {
      setResult('wrong')
      setBlanks((bs) => bs.map((b) => (b.id === 'b1' ? { ...b, status: 'wrong' } : b)))
      setFeedback({ kind: 'wrong', text: feedbackText({ kind: 'wrong', word, explanation: `"${word}" does not go with "a cup of" here.` }) })
    }
  }

  function hint() {
    setHints((h) => Math.max(0, h - 1))
    setRemoved((r) => (r.includes('sing') ? ['sing', 'read'] : ['sing']))
    setFeedback({ kind: 'hint', text: 'One wrong word was taken away.' })
  }

  function reset() {
    setBlanks(BLANKS0)
    setChosen(null)
    setResult(null)
    setRemoved([])
    setFeedback({ kind: null, text: '' })
    setHints(2)
    setActive('b1')
    setGlow([])
    setShowResult(false)
  }

  if (showResult) {
    return (
      <main style={{ padding: 'min(var(--space-5), 4vw)' }} data-testid="puzzle-demo">
        <ResultScreen
          title="World 1, level 3: The morning bridge"
          stars={2}
          fact={{ text: 'In many places, people start the day with a warm drink, and each place has its own way to make it.', source: 'Example text for the demo' }}
          onNext={() => push('Next level (demo)', 'info')}
          onReplay={reset}
          onMap={() => setShowResult(false)}
        />
        <ToastRegion toasts={toasts} onDismiss={dismiss} />
      </main>
    )
  }

  return (
    <main style={{ padding: 'min(var(--space-5), 4vw)', maxWidth: '60rem', margin: '0 auto', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--space-5)' }} data-testid="puzzle-demo">
      <h1>Puzzle components</h1>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }} role="group" aria-label="World palette">
        {WORLDS.map((w) => (
          <Button key={w} variant={w === world ? 'primary' : 'secondary'} aria-pressed={w === world} onClick={() => setWorld(w)}>
            {w.toUpperCase()}
          </Button>
        ))}
        <Button variant="ghost" onClick={reset}>Reset</Button>
        <Button variant="ghost" onClick={() => setGlow(['2,1', '4,0', '4,1', '2,0', '2,2'])}>Glow the map</Button>
        <Button variant="ghost" onClick={() => setShowResult(true)}>Show result screen</Button>
      </div>

      <section aria-label="Sentence" style={{ padding: 'min(var(--space-5), 4vw)', background: 'var(--w-sky-top)', borderRadius: 'var(--radius-lg)' }}>
        <SentenceBlanks sentence={SENTENCE} blanks={blanks} activeId={active} onSelect={setActive} />
      </section>

      <section aria-label="Answer" style={{ display: 'grid', gap: 'var(--space-3)', padding: 'min(var(--space-5), 4vw)', background: 'var(--w-mid)', borderRadius: 'var(--radius-lg)' }}>
        <ChoiceTray options={OPTIONS} value={chosen} result={result} removed={removed} onChoose={choose} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
          <HintButton left={hints} onHint={hint} />
        </div>
      </section>

      <Feedback kind={feedback.kind} text={feedback.text} />

      <section aria-label="Crossing map">
        <h2>Crossing map</h2>
        <CrossingMap rows={5} cols={3} cells={CELLS} activeBlankId={active} glow={glow} />
      </section>

      <ToastRegion toasts={toasts} onDismiss={dismiss} />
    </main>
  )
}
