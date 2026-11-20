import { useEffect, useRef } from 'react'
import { Button, Stars } from '../ui/index.js'

/**
 * Result screen after a level.
 * Props: title, stars (1..3), fact { text, source }, hasNext, onNext, onReplay, onMap.
 * The heading takes focus when the screen opens, so a screen reader starts at "Level complete".
 * Test IDs: result-stars, result-fact. Stars show text such as "2 of 3 stars".
 */
export default function ResultScreen({ title, stars, fact, hasNext = true, onNext, onReplay, onMap }) {
  const heading = useRef(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  return (
    <section className="kc-result" aria-labelledby="kc-result-title" data-testid="result-screen">
      <h2 id="kc-result-title" ref={heading} tabIndex={-1} className="kc-result__title">
        Level complete
      </h2>
      <p className="kc-result__level">{title}</p>
      <Stars value={stars} size="lg" data-testid="result-stars" className="kc-result__stars" />
      {fact ? (
        <figure className="kc-result__fact" data-testid="result-fact">
          <figcaption className="kc-result__fact-label">Did you know?</figcaption>
          <blockquote>{fact.text}</blockquote>
          {fact.source ? <p className="kc-result__source">Source: {fact.source}</p> : null}
        </figure>
      ) : null}
      <div className="kc-result__actions">
        {hasNext ? (
          <Button variant="lantern" size="lg" icon="next" onClick={onNext} data-testid="result-next">
            Next level
          </Button>
        ) : null}
        <Button variant="secondary" icon="replay" onClick={onReplay} data-testid="result-replay">
          Replay
        </Button>
        <Button variant="ghost" icon="map" onClick={onMap} data-testid="result-map">
          Map
        </Button>
      </div>
    </section>
  )
}
