# Test plan

Owner: test engineer · Status: draft for S-03 · Sources: [requirements.md](requirements.md), [architecture.md](architecture.md), [plan.md](plan.md)

## Goals

- Every FR and NFR has at least one automated or recorded check.
- All automated tests run with no network, no paid API, and no real keys.
- Each story PR gets a "pass" or "fail" from the test engineer before the Architect merges.

## Test layers

```mermaid
flowchart TB
    U["Unit<br/>pytest (backend), Vitest (frontend, game core)"] --> A["API<br/>pytest + TestClient + fakes"]
    A --> E["Browser e2e<br/>Playwright in Chrome, /api mocked"]
    E --> X["Accessibility<br/>axe-core + keyboard walk"]
    E --> P["Performance<br/>throttled load, fps, memory"]
    P --> M["Manual device tests<br/>reference devices, VoiceOver, TalkBack"]
```

| Layer | Tool | Location | Owner of tests |
| :--- | :--- | :--- | :--- |
| Unit, backend | pytest | `backend/tests/` | Architect (code owner); test engineer owns `conftest.py` and `fakes.py` |
| Unit, game core and content validator | Vitest / pytest or Node as built in S-04, S-05 | next to the code | Architect |
| Unit, UI and React | Vitest + Testing Library | next to the code | UI and React developers |
| Golden files for the validator | one passing and one failing fixture per rule | `content/` tests | Test engineer writes the fixtures, Architect wires them |
| API | pytest + `TestClient` | `backend/tests/` | Architect, reviewed by test engineer |
| Browser e2e | Playwright (`playwright-core`, system Chrome) | `frontend/tests/` | Test engineer |
| Accessibility | axe-core in Playwright, keyboard walk | `frontend/tests/a11y/` | Test engineer |
| Performance | Playwright + CDP throttling | `frontend/tests/perf/` | Test engineer |
| Manual device | checklist | `docs/delivery/a11y-report.md`, `perf-report.md` | Test engineer |

## Fakes for external services

No test reaches a real service. The `no_network` fixture blocks every non-loopback connection.

| Service | Used by | Fake | Notes |
| :--- | :--- | :--- | :--- |
| Google OAuth (token and userinfo) | S-30 | `FakeGoogle` in `fakes.py` | Returns a fixed subject. Tests cover bad state, bad nonce, and provider error. |
| Apple sign-in | S-32 | `FakeApple` | Returns a signed test `id_token`. The real signature check runs against a test key. |
| Email service (one-time code) | S-31 | `FakeMailer` | Keeps sent messages. Tests read the code from it. |
| Database | S-29 | in-memory SQLite or a temporary file, fresh per test | Migrations run in the fixture. |
| Clock | rate limits, code expiry | `monkeypatch` of the time function | No real waits. |
| Backend API in the browser | all e2e | Playwright route interception on `/api/**` | `state.calls` records what the page sent. |
| Text-to-speech and audio | S-22, S-27 | stub of `speechSynthesis` and `Audio` in an init script | Tests assert calls, not sound. |
| Store, diagnostics | S-34 | the diagnostics route is mocked in the browser | Tests assert the opt-in gate: no call without consent. |

There is no LLM in the product (NFR-05), so no model fake is needed. One test asserts that no module imports an LLM client and that no request goes to an AI host.

## Test data

- Content fixtures: a tiny world `w0` with 2 to 3 levels (valid) and one file per validator rule (invalid). These live under `content/` test folders and never ship.
- Users: fixed UUIDs `u-guest`, `u-a`, `u-b`. Tokens are made by the test helper with the test `JWT_SECRET`.
- Progress: fixtures for the merge rule (server higher, client higher, equal, unknown level ID, bad level ID).
- Time: fixed `serverTime` values in mocks.

## Selector convention

Agreed with the UI and React developers: stable `data-testid` attributes, and ARIA roles and names from the accessibility design (blanks are buttons named "Blank n of m ..."; the choice tray is a radio group; results come in the `aria-live` region). Tests use roles first and `data-testid` second. Never use CSS classes.

| Test ID | Element |
| :--- | :--- |
| `level-select` | Level select page |
| `level-card-<levelId>` | Level card, with `data-state="locked\|open\|done"` |
| `blank-<n>` | Blank button |
| `choice-<n>` | Option in the choice tray |
| `hint-button` | Hint button |
| `result-stars` | Stars on the result screen |
| `result-fact` | Cultural fact on the result screen |
| `feedback-explanation` | Explanation after a wrong answer |
| `sign-in-button` | Opens the sign-in flow |
| `settings-*` | Settings controls (text size, reduced motion, music, effects, voice, diagnostics) |
| `offline-badge` | Offline state |

## Coverage map

Layers: U unit, A API, E browser e2e, X accessibility, P performance, M manual device.

### Functional requirements

| ID | Checks | Layers |
| :--- | :--- | :--- |
| FR-01 | Crossing consistency in the validator and game core; shared letter appears in the crossing blank; at least one crossing per level (not levels 1 to 3) | U, E (S-43) |
| FR-02 | 3 to 4 options, one correct (validator); a wrong word conflicts with a filled crossing; option order differs between plays (seeded shuffle test) | U, E |
| FR-03 | Scene loads per world; character advances on correct and stays on wrong | U (state machine), E, M (visual) |
| FR-04 | Correct feedback visible and audible call; wrong feedback shows explanation and retry; feedback does not depend on colour alone | U, E, X |
| FR-05 | Last blank completes level and unlocks next; locked level does not open (also by URL); world boundary unlock | U, E (S-43) |
| FR-06 | Star rule table (mistakes and hints to stars); best stars kept on replay | U |
| FR-07 | Hint removes one option or reveals one letter; count drops; no hint at zero, with message; hint counts in stars | U, E |
| FR-08 | Difficulty metrics per world do not decrease on average (validator report over shipped content); CEFR tag on each level | U (content test) |
| FR-09 | Result screen shows a fact; facts are present for each level; human review is a manual gate | U, M |
| FR-10 | Guest plays at once; guest progress merges on sign-in with the max rule; same progress on a second device; deletion removes server data | A, E (S-43) |
| FR-11 | Offline: all levels playable after first load; sync request sent after going online | E (S-43), M |
| FR-12 | Tutorial steps on level 1; skipped on return; can be skipped | E |
| FR-13 | Each audio switch stops that audio and persists; sound control speaks the sentence (stub); feedback clear with audio off | E, X, M |
| FR-14 | Text size, reduced motion, audio, sign-in settings apply at once and persist | E, X |
| FR-15 | Validator fails on each rule (golden files); only `approved` levels ship; no AI content at play time | U |
| FR-16 | Level select shows worlds, levels, stars, locked states; resume or restart after quit | U, E |
| FR-17 | Web build runs; store builds run on device | E, M |

### Non-functional requirements

| ID | Checks | Layers |
| :--- | :--- | :--- |
| NFR-01 | Initial JS gzip <= 350 KB; playable <= 5 s on throttled fast 4G; p95 fps >= 50; memory <= 300 MB on Android | P, M |
| NFR-02 | JWT checks; user ID from token only; 401 and 403 paths; security headers; 64 KB body limit returns 413; CORS origins; rate limits return 429; unsafe production start is refused; no secret in the repository | A, U |
| NFR-03 | Diagnostics off by default and sent only after consent; export returns all user data; delete removes all rows; no email stored; no cookies except OAuth state | A, E |
| NFR-04 | axe-core with no serious or critical issues on each page; keyboard-only play; 200 % text and reduced motion; live region announcements; target size 44 px | X, M |
| NFR-05 | No AI host request in any test; no LLM client in dependencies | U, E |
| NFR-06 | Core play with the API down (all `/api` aborted); sync retries after failure | E |
| NFR-07 | Chrome in CI; Firefox and WebKit smoke run by the e2e harness when channels exist; Safari, Edge on device | E, M |
| NFR-08 | Lint, tests and build pass in CI; the e2e exit code is non-zero on a failed check | CI |
| NFR-09 | CEFR tag and review status checked by the validator; the human review is manual | U, M |
| NFR-10 | No hard-coded UI text outside the i18n catalogue (a scan test) | U |
| NFR-11 | Store assets checklist | M |

## Journeys for e2e (S-43)

| Journey | Check |
| :--- | :--- |
| 1 Guest tutorial | Finish the tutorial level, get stars, level 2 unlocks |
| 2 Sign-in merge | Guest signs in (mocked), merged progress shows the higher values |
| 3 Wrong choice | Explanation shows, no advance; right choice advances |
| 5 Keyboard only | Full level with the keyboard only (S-44) |
| 6 Offline | Play offline, complete a level, go online, a sync request is sent |
| Locked URL | Opening a locked level by URL does not open it |

## AI behaviour and cost checks

The product has no AI at play time, so the skills `responsible-ai-guardrails` and `llm-cost-guard-rate-limit` apply only in a reduced form:

- No LLM client dependency and no AI host call (NFR-05).
- Rate limit tests for the auth and diagnostics routes (429 with `Retry-After`).
- Content authored by AI agents is checked by the validator and by the human review gate, not by runtime tests.

## Reference devices (NFR-01, NFR-07)

| Device | OS | Use |
| :--- | :--- | :--- |
| iPhone 12 | iOS 17 | Performance, VoiceOver |
| iPhone SE (2nd gen) | iOS 16 or later | Low-end iOS, minimum OS |
| Samsung Galaxy A54 | Android 14 | Mainstream Android |
| Google Pixel 6a | Android 14 | TalkBack, memory |
| Samsung Galaxy A50 (2019) | Android 9 | Lowest tier, minimum OS |

Desktop: current and previous major Chrome, Firefox, Edge, and Safari. The agent team has no physical devices. Device tests are manual and are marked "not run" in the reports until the user or a device lab runs them. Chrome device emulation with CPU throttling is a proxy only, and the reports say so.

## Commands

| What | Command |
| :--- | :--- |
| Backend tests | `cd backend && python -m pytest` |
| Backend lint | `cd backend && ruff check app tests` |
| Frontend unit tests | `cd frontend && npm test` |
| Browser e2e | `cd frontend && npm run test:e2e` |
| Lint and build | `cd frontend && npm run lint && npm run build` |

## Sign-off rule

For each story PR the test engineer runs the full suite on the PR branch and sends the Architect "pass" with the command output, or "fail" with the failing test and the likely owner. Tests that were not run are listed as not run. The final `test-report.md` lists results, AC coverage, gaps, and flaky tests.

## Risks

| Risk | Mitigation |
| :--- | :--- |
| Canvas content cannot be read by tests | All play state is in the DOM (architecture); tests use the DOM only. Visual checks are manual. |
| Timing flakes in animations | Wait for elements, not time; reduced motion in e2e by default. |
| No real devices | Manual checklist; report gaps honestly. |
| Vite cold start reloads the page | Warm-up step in the harness. |
