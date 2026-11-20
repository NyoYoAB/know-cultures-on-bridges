import { Button, IconButton } from '../ui/index.js'
import HintButton from './HintButton.jsx'

/**
 * Head-up display over the scene: back, level title, hints, audio, and the crossing map (as children).
 * Props: title, hintsLeft, onHint, onBack, audioOn, onToggleAudio, onSettings (optional), children (the CrossingMap).
 * Test IDs: hint-button (from HintButton), settings-music (audio toggle).
 */
export default function PuzzleHud({ title, hintsLeft, onHint, onBack, audioOn, onToggleAudio, onSettings, children }) {
  return (
    <header className="kc-hud">
      <div className="kc-hud__bar">
        <Button variant="ghost" icon="back" onClick={onBack} data-testid="hud-back">
          Map
        </Button>
        <h1 className="kc-hud__title">{title}</h1>
        <div className="kc-hud__tools">
          <HintButton left={hintsLeft} onHint={onHint} />
          <IconButton icon={audioOn ? 'sound' : 'mute'} label={audioOn ? 'Turn sound off' : 'Turn sound on'} pressed={audioOn} onClick={onToggleAudio} data-testid="settings-music" />
          {onSettings ? <IconButton icon="settings" label="Settings" onClick={onSettings} data-testid="hud-settings" /> : null}
        </div>
      </div>
      {children ? <div className="kc-hud__map">{children}</div> : null}
    </header>
  )
}
