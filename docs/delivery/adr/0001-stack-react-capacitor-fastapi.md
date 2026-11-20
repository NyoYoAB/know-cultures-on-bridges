# ADR-0001: One React codebase with Capacitor, and a small FastAPI backend

Status: proposed (gate 2) · Date: 2026-11-20

## Context

The game must run on the web, iOS and Android with the same content and progress (FR-17), work offline (FR-11), meet WCAG 2.2 AA (NFR-04), and look rich in 2.5D (FR-03). The installed skills cover a FastAPI + React (Vite) monorepo, Capacitor, Google OAuth, Render, Vercel, CI and tests.

## Decision

- One React 19 + Vite app (`frontend/`) for all three targets. Capacitor 7 wraps the same build for iOS and Android (`capacitor-mobile-wrap`).
- A small FastAPI backend (`backend/`) for optional sign-in, progress sync, data rights, and opt-in diagnostics (`fastapi-react-scaffold`).
- JavaScript with JSDoc types, checked by `tsc --noEmit --checkJs` on `game/core` and `content/tools`. This gives strict types where the logic is hard, with no change to the skill templates.

## Options rejected

| Option | Why not |
| :--- | :--- |
| Unity or Godot | Excellent visuals, but large web builds (slow first load, NFR-01), weak DOM accessibility for screen readers, no installed skills, harder text rendering and localisation. |
| Flutter | Good on mobile, but web canvas rendering hurts accessibility and first load; no installed skills. |
| React Native + separate web | Two UI codebases for one small team; weaker WebGL scenes on the web. |
| No backend (local only) | Fails FR-10 (sync across devices) and server-side account deletion. |
| Firebase or Supabase as backend | Fast start, but a third-party SDK in the client, vendor lock-in, and no installed skills; the API is only about 12 routes. |

## Consequences

- One build, one test suite, one content bundle for all platforms.
- Mobile quality depends on the system web view; see the quality tiers in ADR-0002 and the device test story.
- Apple rule 4.2 (minimum functionality) needs native value: bundled offline content, native TTS, haptics, Sign in with Apple.
