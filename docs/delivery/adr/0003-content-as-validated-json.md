# ADR-0003: Content as validated JSON in the repository

Status: proposed (gate 2) · Date: 2026-11-20

## Context

About 50 levels in 5 worlds, written by the team and approved by the user (A19). No AI at play time (NFR-05). Every crossing must be consistent and every blank must have exactly one correct option (FR-15). Content must work offline (FR-11).

## Decision

- One JSON file per level in `content/worlds/<world>/`, described by a JSON Schema (`content/schema/level.schema.json`). Stable level IDs (`w1-l03`) are the progress keys.
- The **validator** (`content/tools/validate.mjs`) imports the same game core as the app (`frontend/src/game/core/`). It runs in CI on each pull request and fails the build on any error. With `--release` it also requires `review.status = approved`.
- A **layout helper** places the crossing words automatically. A **review-pack** export makes a Markdown table per world for the user to approve.
- Content is bundled into the app at build time (Vite JSON import, one chunk per world), so it works offline and needs no API.

## Options rejected

| Option | Why not |
| :--- | :--- |
| Headless CMS | A service, an account and a network dependency for 50 static files; no offline benefit. |
| Content in the database, served by the API | Breaks offline-first and needs admin tooling. |
| Levels generated at play time | Ruled out by the user (hand-written, no AI at play time). |
| Spreadsheet as the source | Easy to edit, but crossings and coordinates need structure; the review pack gives the readable view instead. |

## Consequences

- A content fix needs a new web deploy and a new store build.
- Authors run `npm run content:validate` before a pull request; CI repeats it.
