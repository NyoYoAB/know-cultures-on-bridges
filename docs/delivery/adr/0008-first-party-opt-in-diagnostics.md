# ADR-0008: First-party, opt-in diagnostics, no third-party SDKs

Status: proposed (gate 2) · Date: 2026-11-20

## Context

Analytics must be anonymous and opt-in (NFR-03). Crash and error reporting is needed (NFR-08). Players are 13+.

## Decision

- No third-party analytics or crash SDK in the client.
- When the player opts in, the app sends allow-listed events (`level_start`, `level_complete`, `hint_used`, `tutorial_done`, with `levelId` only) to `POST /api/diagnostics/events`. The server keeps **daily counts only**: no user ID, no device ID, no IP address.
- When the player opts in, uncaught errors go to `POST /api/diagnostics/errors`. The client removes query strings and tokens and truncates the text. The server keeps them for 30 days.
- Native crashes use the store consoles (Google Play vitals, App Store Connect crash reports), which need no SDK.
- The consent screen shows "Allow" and "No thanks" with equal weight. The player can change the choice at any time in settings.

## Options rejected

| Option | Why not |
| :--- | :--- |
| Google Analytics or Firebase | Third-party tracking, complex consent, data transfers, not a good fit for a teen audience. |
| Sentry | A good tool, but an extra processor and SDK; first-party error reports are enough for release 1. It can be added later with consent. |
| No diagnostics | Fails NFR-08 and gives no signal about level difficulty. |

## Consequences

- Less detail than a commercial tool, but enough to see which levels are too hard.
