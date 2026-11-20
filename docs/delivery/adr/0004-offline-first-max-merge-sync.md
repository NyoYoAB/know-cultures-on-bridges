# ADR-0004: Offline-first progress with max-merge sync

Status: proposed (gate 2) · Date: 2026-11-20

## Context

Guests play with no account (FR-10). Signed-in players play on many devices, sometimes offline (FR-11). On a conflict the higher level and star values are kept (A17). The backend can sleep on a free plan (ADR-0006).

## Decision

- The device is the primary store: IndexedDB (`idb-keyval`), key prefix `kcb:`. Each answer saves the resume state; each level completion saves progress.
- Progress is a map `levelId -> { bestStars, firstCompletedAt }` plus `tutorialDone`. The merge is `max(bestStars)`, `min(firstCompletedAt)`, `OR(tutorialDone)`. This is a state-based CRDT (a join-semilattice): commutative, associative and idempotent.
- Sync sends the full local state with `PUT /api/progress` and saves the merged answer. It runs on sign-in, on level completion, on app resume, and when the network comes back. Failures retry with exponential backoff. There is no operation log.
- Unlocks are derived from completed levels and content order; they are never stored.

## Options rejected

| Option | Why not |
| :--- | :--- |
| Server as the source of truth | Play would depend on the network. |
| Last write wins | Can lose stars that were earned offline on another device. |
| Event log with replay | More code and storage for no gain; the data is a simple max-merge. |

## Consequences

- No conflicts to show to the player. A sync can never lose progress.
- Stars are not protected against cheating; acceptable because there are no leaderboards.
