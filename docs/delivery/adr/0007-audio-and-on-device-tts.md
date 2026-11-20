# ADR-0007: Audio with Howler and on-device TTS

Status: proposed (gate 2) · Date: 2026-11-20

## Context

Music, sound effects and pronunciation of completed sentences, all can be muted (FR-13). Pronunciation uses on-device text-to-speech (A18): zero cost, works offline.

## Decision

- **Howler.js** for music (one loop per world, cross-faded) and sound effects (one audio sprite). Audio starts only after the first user gesture (browser autoplay rules). Separate volume and mute for music, effects and voice, saved in settings.
- **TTS adapter** with one interface, `speak(text, { rate })`:
  - Web and iOS: Web Speech API (`speechSynthesis`) with the best available `en-*` voice (prefer enhanced `en-GB` or `en-US` voices).
  - Android app: `@capacitor-community/text-to-speech`, because Android web views do not support `speechSynthesis` reliably.
  - If no English voice exists, the speak button is hidden and the text stays visible.
- Haptics on correct answers and crossings in the mobile apps (`@capacitor/haptics`), with a setting to turn them off.

## Options rejected

| Option | Why not |
| :--- | :--- |
| Recorded voice-over | Best quality, but costly for 50 levels with several sentences each; can be added later per world. |
| Cloud TTS | Costs money, needs the network, and sends text to a third party. |
| Web Audio API by hand | Howler already handles sprites, unlock on gesture, and iOS quirks. |

## Consequences

- Voice quality and accent vary by device; the device test story checks the reference devices.
