import { useEffect, useState } from 'react'
import { Button, Dialog, IconButton, Sheet, Slider, Stars, Toggle, ToastRegion, useToasts } from './index.js'

const WORLDS = ['w1', 'w2', 'w3', 'w4', 'w5']

/**
 * Development page: every UI kit component and state on one screen, with controls for
 * world palette, text size (100 to 200 %) and reduced motion. Mount it on a dev-only route (for example /dev/ui).
 */
export default function UiKitDemo() {
  const [world, setWorld] = useState('w1')
  const [scale, setScale] = useState(1)
  const [reduced, setReduced] = useState(false)
  const [music, setMusic] = useState(true)
  const [volume, setVolume] = useState(60)
  const [dialog, setDialog] = useState(false)
  const [sheet, setSheet] = useState(false)
  const { toasts, push, dismiss } = useToasts()

  // The page sets the tokens the same way the app will: on the root element.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.world = world
    root.dataset.motion = reduced ? 'reduced' : 'full'
    root.style.setProperty('--text-scale', String(scale))
  }, [world, reduced, scale])

  return (
    <main className="kc-demo" style={{ padding: 'var(--space-5)', maxWidth: '60rem', margin: '0 auto' }} data-testid="ui-kit-demo">
      <h1>UI kit</h1>

      <section aria-labelledby="demo-settings" style={{ marginBlockStart: 'var(--space-6)' }}>
        <h2 id="demo-settings">Settings for this page</h2>
        <div style={{ display: 'grid', gap: 'var(--space-4)', gridTemplateColumns: 'repeat(auto-fit, minmax(min(14rem, 100%), 1fr))' }}>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 700 }}>World palette</legend>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {WORLDS.map((w) => (
                <Button key={w} variant={w === world ? 'primary' : 'secondary'} aria-pressed={w === world} onClick={() => setWorld(w)}>
                  {w.toUpperCase()}
                </Button>
              ))}
            </div>
          </fieldset>
          <Slider label="Text size" value={Math.round(scale * 100)} min={100} max={200} step={25} format={(v) => `${v}%`} onChange={(v) => setScale(v / 100)} />
          <Toggle label="Reduced motion" checked={reduced} onChange={setReduced} />
        </div>
      </section>

      <section aria-labelledby="demo-buttons" style={{ marginBlockStart: 'var(--space-6)' }}>
        <h2 id="demo-buttons">Buttons</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center' }}>
          <Button icon="play" size="lg">Play</Button>
          <Button variant="lantern">Next level</Button>
          <Button variant="secondary" icon="replay">Replay</Button>
          <Button variant="ghost" icon="map">Map</Button>
          <Button busy>Saving</Button>
          <Button disabled>Locked</Button>
          <IconButton icon="settings" label="Settings" />
          <IconButton icon="hint" label="Use a hint" variant="primary" />
          <IconButton icon="sound" label="Sound" variant="ghost" pressed />
        </div>
      </section>

      <section aria-labelledby="demo-controls" style={{ marginBlockStart: 'var(--space-6)' }}>
        <h2 id="demo-controls">Toggle and slider</h2>
        <div style={{ display: 'grid', gap: 'var(--space-4)', maxWidth: '28rem' }}>
          <Toggle label="Music" description="Plays quiet music while you solve." checked={music} onChange={setMusic} data-testid="settings-music" />
          <Toggle label="Voice" description="Not available on this device." checked={false} disabled />
          <Slider label="Music volume" value={volume} onChange={setVolume} format={(v) => `${v}%`} data-testid="settings-volume" />
        </div>
      </section>

      <section aria-labelledby="demo-stars" style={{ marginBlockStart: 'var(--space-6)' }}>
        <h2 id="demo-stars">Stars</h2>
        <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
          {[0, 1, 2, 3].map((n) => (
            <Stars key={n} value={n} />
          ))}
          <Stars value={2} size="lg" data-testid="result-stars" />
        </div>
      </section>

      <section aria-labelledby="demo-overlays" style={{ marginBlockStart: 'var(--space-6)' }}>
        <h2 id="demo-overlays">Dialog, sheet and toasts</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <Button variant="secondary" onClick={() => setDialog(true)}>Open dialog</Button>
          <Button variant="secondary" onClick={() => setSheet(true)}>Open sheet</Button>
          <Button variant="secondary" onClick={() => push('Progress saved on this device.', 'success')}>Success toast</Button>
          <Button variant="secondary" onClick={() => push('You are offline. Your game still works.', 'info')}>Info toast</Button>
          <Button variant="secondary" onClick={() => push('That word does not fit here.', 'warning')}>Warning toast</Button>
          <Button variant="secondary" onClick={() => push('We could not save. Try again.', 'error')}>Error toast</Button>
        </div>
      </section>

      <Dialog
        open={dialog}
        onClose={() => setDialog(false)}
        title="Leave this level?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialog(false)}>Keep playing</Button>
            <Button variant="lantern" onClick={() => setDialog(false)}>Leave</Button>
          </>
        }
      >
        <p>Your answers on this bridge are saved. You can come back at any time.</p>
      </Dialog>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Settings">
        <Toggle label="Music" checked={music} onChange={setMusic} />
        <Slider label="Music volume" value={volume} onChange={setVolume} format={(v) => `${v}%`} />
      </Sheet>
      <ToastRegion toasts={toasts} onDismiss={dismiss} />
    </main>
  )
}
