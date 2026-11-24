import { useEffect, useRef, useState } from 'react'
import { createSceneEngine } from '../engine/index.js'
import { BRIDGE_TYPES } from '../bridges/geometry.js'

const SLOTS = [
  { id: 's1', kind: 'sentence', weight: 3 },
  { id: 'b1', kind: 'blank', weight: 1 },
  { id: 'b2', kind: 'blank', weight: 1 },
  { id: 'b3', kind: 'blank', weight: 1 },
]

/**
 * Development page for the scene engine (ADR-0002): every engine call on one screen, with the anchor
 * rectangles drawn as DOM boxes over the canvas, the way the puzzle layer will use them.
 * Mount on a dev-only route (for example /dev/scene). This page is the only place that talks to the engine here.
 */
export default function ScenePlayground() {
  const hostRef = useRef(null)
  const [engine, setEngine] = useState(null)
  const [anchors, setAnchors] = useState([])
  const [tier, setTier] = useState('-')
  const [log, setLog] = useState('Loading the scene...')
  const [reduced, setReduced] = useState(false)
  const [bridgeType, setBridgeType] = useState('stone-arch')
  const [rendering, setRendering] = useState(false)

  useEffect(() => {
    let cancelled = false
    let created
    const offs = []
    createSceneEngine(hostRef.current, { quality: 'auto' }).then(async (e) => {
      if (cancelled) return e.destroy()
      created = e
      setEngine(e)
      offs.push(e.onAnchors(setAnchors), e.onQuality((q) => setTier(`${q.tier}${q.auto ? ' (auto)' : ''}`)))
      await e.loadWorld('w1')
      await e.showBridge({ type: 'stone-arch', slots: SLOTS })
      setLog('Ready.')
    })
    return () => {
      cancelled = true
      offs.forEach((off) => off())
      created?.destroy()
    }
  }, [])

  useEffect(() => {
    if (!engine) return undefined
    const poll = setInterval(() => setRendering(engine.isRendering), 250)
    return () => clearInterval(poll)
  }, [engine])

  const run = (label, fn) => async () => {
    setLog(`${label}...`)
    try {
      await fn(engine)
      setLog(`${label}: done`)
    } catch (err) {
      setLog(`${label}: ${err.message}`)
    }
  }

  return (
    <main data-testid="scene-playground" style={{ display: 'grid', gridTemplateRows: 'auto 1fr', minHeight: '100dvh' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', padding: '0.75rem', background: 'var(--c-paper, #fbf6ec)' }}>
        {['w1', 'w2', 'w3', 'w4', 'w5'].map((w) => (
          <button key={w} onClick={run(`Load ${w}`, async (e) => { await e.loadWorld(w); await e.showBridge({ type: bridgeType, slots: SLOTS }) })}>{w}</button>
        ))}
        <select aria-label="Bridge type" value={bridgeType} onChange={(ev) => { setBridgeType(ev.target.value); run('Show bridge', (e) => e.showBridge({ type: ev.target.value, slots: SLOTS }))() }}>
          {BRIDGE_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <button onClick={run('Light b1', (e) => e.lightPlank('b1'))}>Light b1</button>
        <button onClick={run('Light b2', (e) => e.lightPlank('b2'))}>Light b2</button>
        <button onClick={run('Open bridge', (e) => e.openBridge())}>Open</button>
        <button onClick={run('Close bridge', (e) => e.closeBridge())}>Close</button>
        <button onClick={run('Reset planks', (e) => e.resetPlanks())}>Reset</button>
        <button onClick={run('Pan right', (e) => e.panTo(1))}>Pan right</button>
        <button onClick={run('Pan left', (e) => e.panTo(0))}>Pan left</button>
        <button onClick={run('Walk to b1', (e) => e.walkTo('b1'))}>Walk b1</button>
        <button onClick={run('Walk to b3', (e) => e.walkTo('b3'))}>Walk b3</button>
        <button onClick={run('Run to b3', (e) => e.runTo('b3'))}>Run b3</button>
        <button onClick={run('Signature moment', (e) => e.playSignature())}>Signature</button>
        <button onClick={run('Stumble', (e) => e.stumble())}>Stumble</button>
        <button onClick={run('Celebrate', (e) => e.celebrate())}>Celebrate</button>
        {['auto', 'high', 'medium', 'low'].map((q) => (
          <button key={q} onClick={run(`Quality ${q}`, (e) => e.setQuality(q))}>{q}</button>
        ))}
        <label>
          <input type="checkbox" checked={reduced} onChange={(ev) => { setReduced(ev.target.checked); engine?.setReducedMotion(ev.target.checked) }} />
          Reduced motion
        </label>
        <span role="status" data-testid="scene-status">{log} Tier: {tier}. Rendering: {rendering ? 'yes' : 'idle'}.</span>
      </div>
      <div style={{ position: 'relative', minHeight: '24rem' }}>
        <div ref={hostRef} style={{ position: 'absolute', inset: 0 }} />
        {anchors.map((a) => (
          <div
            key={a.id}
            data-testid={`anchor-${a.id}`}
            style={{ position: 'absolute', left: a.x, top: a.y, width: a.width, height: a.height, border: '2px dashed #fff', background: a.kind === 'sentence' ? 'rgb(0 0 0 / 0.35)' : 'rgb(255 255 255 / 0.2)', color: '#fff', font: '600 0.8rem sans-serif', padding: 4, boxSizing: 'border-box', pointerEvents: 'none' }}
          >
            {a.id}
          </div>
        ))}
      </div>
    </main>
  )
}
