# Architecture

<!-- Written by the Solution Architect. Approved by the user before the build starts. -->

Status: draft for gate 2 (2026-11-20)

## Summary

Know Cultures on Bridges is an offline-first word game. It is one React (Vite) app that runs on the web, and in iOS and Android store apps through Capacitor. The game screen has two layers. A WebGL scene (PixiJS) draws the 2.5D world: parallax layers, animated water, sky and weather, the bridge, and the walking character. A DOM layer on top draws the puzzle (sentences, blanks, choices, crossing map), so the game works with a keyboard and a screen reader. All 50 levels are JSON files in the repository. They are checked at build time by a validator that uses the same game core as the app, and they ship inside the app. There is no AI call at play time. A small FastAPI backend with Postgres keeps only optional sign-in identities and progress (best stars per level), and merges progress from many devices with a "keep the higher value" rule. The game never waits for the backend.

Key decisions: [ADR-0001](adr/0001-stack-react-capacitor-fastapi.md) stack, [ADR-0002](adr/0002-pixi-scene-with-dom-puzzle-layer.md) rendering, [ADR-0003](adr/0003-content-as-validated-json.md) content, [ADR-0004](adr/0004-offline-first-max-merge-sync.md) sync, [ADR-0005](adr/0005-guest-first-passwordless-auth.md) sign-in, [ADR-0006](adr/0006-hosting-vercel-render-postgres.md) hosting, [ADR-0007](adr/0007-audio-and-on-device-tts.md) audio, [ADR-0008](adr/0008-first-party-opt-in-diagnostics.md) diagnostics, [ADR-0009](adr/0009-art-pipeline-vector-plus-procedural.md) art pipeline.

## Context

```mermaid
flowchart LR
    player(["Player 13+<br/>web, iOS, Android"]) --> app["Game app<br/>React + PixiJS<br/>(PWA and Capacitor)"]
    editor(["Content editor<br/>(team, user reviews)"]) --> repo["Git repository<br/>content/*.json + validator"]
    repo -- "CI: validate, build, bundle" --> app
    app -- "optional: sign-in, sync,<br/>opt-in diagnostics" --> api["Bridges API<br/>FastAPI"]
    api --> db[("Postgres<br/>identities, progress")]
    api --> google["Google OAuth"]
    api --> apple["Sign in with Apple"]
    api --> mail["Transactional email<br/>(one-time codes)"]
    app --> tts["On-device TTS<br/>(Web Speech / native)"]
```

There is no LLM provider. No player data goes to a third party, except the sign-in provider the player chooses and the email service that sends a one-time code.

## Containers and responsibilities

```mermaid
flowchart TB
    subgraph Client["Game app (one Vite build, three targets)"]
        direction TB
        pages["Pages and routing<br/>(React)"]
        puzzle["Puzzle layer: DOM, ARIA<br/>components/game"]
        scene["Scene layer: PixiJS WebGL<br/>scene/ (decorative, aria-hidden)"]
        core["Game core (pure JS)<br/>game/core: grid, crossings,<br/>choices, hints, stars, unlocks"]
        store["Local store: IndexedDB<br/>progress, settings, resume"]
        sync["Sync client<br/>max-merge, retry"]
        audio["Audio: Howler (music, SFX)<br/>TTS adapter"]
        content["Content bundle<br/>levels JSON (validated)"]
        pages --> puzzle & scene
        puzzle --> core
        core --> content
        pages --> store --> sync
    end
    subgraph Tooling["Content tooling (Node, CI)"]
        validator["validate.mjs"] --> core
        layout["layout.mjs<br/>(crossing placement)"]
        review["review-pack.mjs<br/>(Markdown for the user)"]
    end
    sync -- "HTTPS + Bearer JWT" --> api["FastAPI<br/>auth, progress, privacy, diagnostics"]
    api --> pg[("Postgres")]
```

| Container | Technology | Responsibility | Owner role |
| :--- | :--- | :--- | :--- |
| Game core | Plain ES modules with JSDoc types, Vitest | Level model, crossing logic, choice shuffle, hints, star rule, unlock rule. No DOM, no network. Shared by the app and the validator. | Architect |
| Content | JSON files + JSON Schema | 5 worlds x 10 levels, world bible, cultural facts with sources | Architect |
| Content tooling | Node 22 scripts | Validator (fails CI), layout helper, review-pack export | Architect |
| Scene layer | PixiJS v8 (WebGL 2, WebGPU when available) | Parallax world, water and sky shaders, weather particles, bridges, character rig, camera, quality tiers, reduced-motion mode | UI developer |
| Puzzle layer and UI kit | React 19, CSS custom properties | Design tokens, sentence planks with blanks, choice tray, crossing map, feedback, result screen, dialogs | UI developer |
| App logic | React 19, React Router, idb-keyval, vite-plugin-pwa | Pages, game state machine, level select, tutorial, settings, offline cache, audio service, sign-in flow, sync client | React developer |
| Native shells | Capacitor 7 (iOS, Android) | Store apps, deep-link return, native TTS, haptics, splash and icons | CI/CD engineer (platform projects), React developer (native helper) |
| Backend | FastAPI, SQLAlchemy 2, Alembic, Postgres | Sign-in (Google, Apple, email code), JWT, progress merge, export and deletion, opt-in diagnostics | Architect |
| CI/CD | GitHub Actions, Vercel, Render | Lint, tests, content validation, builds, deploys, mobile build, release PR | CI/CD engineer |

### Game screen layers

```mermaid
flowchart TB
    subgraph Screen["Level screen (bottom to top)"]
        L1["PixiJS canvas: sky, far hills, mid city, water, bridge, character, foreground, weather"]
        L2["DOM overlay anchored to bridge plank positions: sentence text and blank slots (buttons)"]
        L3["DOM HUD: crossing map, hints, stars, pause, audio"]
        L4["DOM choice tray: 3 to 4 word cards (radio group)"]
        L5["aria-live region: feedback and progress announcements"]
    end
```

The scene layer publishes the screen positions of the plank anchors each frame that the camera moves. The DOM layer places the sentence there with a CSS transform. Text is always real DOM text: it is sharp at every text size, it is read by a screen reader, and it can be translated later (NFR-10).

### Play loop

```mermaid
sequenceDiagram
    actor P as Player
    participant UI as Puzzle layer
    participant SM as Level state machine
    participant C as Game core
    participant S as Scene
    participant A as Audio
    P->>UI: Select blank (tap, Enter, arrows)
    UI->>SM: selectBlank(b2)
    SM->>C: choicesFor(b2, filled)
    C-->>UI: 3 to 4 options (seeded shuffle) + crossing letters
    P->>UI: Choose "bridge"
    UI->>SM: answer(b2, "bridge")
    SM->>C: check(b2, "bridge")
    alt correct
        C-->>SM: correct, shared letters to fill
        SM->>S: walkTo(next anchor)
        SM->>A: play("correct"), haptic
        SM-->>UI: fill letters in crossing blanks, announce
    else wrong
        C-->>SM: wrong + explanation
        SM->>S: stumble (no advance)
        SM-->>UI: gentle feedback (icon + text, not colour only)
    end
    SM->>SM: all blanks done? -> stars, unlock, save to IndexedDB
    SM->>S: crossing celebration
```

### Blank state machine

```mermaid
stateDiagram-v2
    [*] --> Locked: crossing data only
    Locked --> Open: player reaches the blank
    Open --> Selected: select
    Selected --> Open: deselect
    Selected --> Wrong: wrong option
    Wrong --> Selected: retry (option struck out)
    Selected --> Filled: correct option
    Filled --> [*]
```

All blanks of a level are selectable at any time (the player can solve them in any order). "Locked" applies only to the walk: the character walks to the first unfilled blank in reading order.

## Game rules (defaults, documented for FR-06 and FR-07)

| Rule | Default | Where |
| :--- | :--- | :--- |
| Options per blank | 3 or 4, exactly one correct | level file, validator |
| Option order | Shuffled with a seed per play (new seed on each start) | `game/core/choices.js` |
| Crossing constraint | Every distractor of a crossing blank must differ from the answer in at least one crossing cell, so a wrong word is visibly inconsistent with a filled crossing | validator |
| Hints per level | Set in the level file: 3 in world 1, 2 in worlds 2 and 3, 1 in worlds 4 and 5 | level file |
| Hint effect | First hint on a blank removes one wrong option; a second hint on the same blank reveals one letter | `game/core/hints.js` |
| Stars | 3 stars: no mistakes and no hints. 2 stars: mistakes + hints is 1 or 2. 1 star: more than 2 | `game/core/stars.js` |
| Best result | The highest star count per level is kept, locally and on the server | core + backend |
| Unlock | A level is open when the previous level in content order is complete. Level 1 of world N+1 opens when level 10 of world N is complete | `game/core/unlocks.js` |
| Resume | Mid-level state (filled blanks, mistakes, hints, seed) is saved after each answer | IndexedDB |

## Content design

### Level file

One file per level: `content/worlds/<world-id>/<level-id>.json`. Level IDs are stable (for example `w1-l03`). Progress keys use the ID, so text fixes do not reset progress.

```json
{
  "id": "w1-l03",
  "world": "w1",
  "order": 3,
  "cefr": "A1",
  "title": "Morning at the Lantern Bridge",
  "hints": 3,
  "grid": { "cols": 9, "rows": 7 },
  "sentences": [
    { "id": "s1", "text": "I drink {b1} with my breakfast.", "bridge": "stone-arch" },
    { "id": "s2", "text": "The {b2} is very long and old.", "bridge": "stone-arch" }
  ],
  "blanks": [
    { "id": "b1", "answer": "tea", "dir": "down", "row": 0, "col": 5,
      "options": ["tea", "tie", "toy"],
      "explain": { "tie": "A tie is clothes for your neck. You cannot drink it.", "toy": "A toy is for play. You cannot drink it." } },
    { "id": "b2", "answer": "bridge", "dir": "across", "row": 1, "col": 0,
      "options": ["bridge", "bright", "broken"],
      "explain": { "bright": "Bright is an adjective. Here we need a noun.", "broken": "Broken is an adjective. After \"The\" we need a noun here." } }
  ],
  "fact": { "text": "…", "source": "…" },
  "review": { "status": "draft", "editor": null, "date": null }
}
```

In this example, "bridge" runs across row 1 and "tea" runs down column 5. They share cell (1, 5): the "e" of both words. The distractors "tie" and "toy" have a different letter in that cell ("i", "o"), and so do "bright" and "broken" ("t", "n"). So each wrong word is visibly inconsistent once the crossing word is filled. Distractors have the same length as the answer (validator rule), so the slot length alone does not give the answer away.

```mermaid
erDiagram
    WORLD ||--|{ LEVEL : contains
    LEVEL ||--|{ SENTENCE : has
    SENTENCE ||--|{ BLANK : "has 1..n"
    BLANK ||--|{ OPTION : "3..4"
    LEVEL ||--|| FACT : shows
    BLANK }o--o{ BLANK : "crosses (shared cell)"
```

### Validator rules (FR-01, FR-02, FR-08, FR-15)

The validator (`content/tools/validate.mjs`) uses the game core, so the app and the build agree. It fails the build on any error.

| Check | Error when |
| :--- | :--- |
| Schema | A required field is missing or has the wrong type (JSON Schema, Ajv) |
| IDs | Duplicate or malformed IDs; `{bN}` in text does not match a blank; a blank is not used in text |
| Answer | Answer is not lower-case letters `a-z`; answer not in options |
| Options | Fewer than 3 or more than 4; duplicates; exactly one option is the answer |
| Grid | A blank runs outside the grid; two blanks put different letters in one cell; two parallel blanks touch and make an unintended word |
| Crossing | Any level: no crossing (FR-01). Levels 4+: the crossing graph is not connected (only w1 levels 1 to 3 may have an unlinked blank) |
| Distractors | A distractor has a different length from the answer; a distractor of a crossing blank matches the answer at every crossing cell (FR-02) |
| Explanations | A distractor has no explanation |
| CEFR | Tag missing; tag lower than the world minimum; tag decreases by more than one band inside a world |
| Difficulty | World averages of blanks, grid area, sentence length, and CEFR rank decrease from one world to the next (FR-08) |
| Facts | Fact missing, or no source |
| Release | `review.status` is not `approved` (only on the release branch: `--release` flag) |

Two helper tools support authors:

- `layout.mjs` takes sentences, answers and distractors, and finds a compact crossing placement (backtracking search). Authors do not hand-place coordinates.
- `review-pack.mjs` writes `content/review/<world>.md`: every sentence with the answer, distractors, explanations, and the fact, in a table the user can review and approve.

### Worlds (draft, final names in the world bible, story S-08)

| World | Inspired by | Bridge types | CEFR | Weather and light |
| :--- | :--- | :--- | :--- | :--- |
| w1 | East Asia | stone arch, wooden zigzag, lantern bridge | A1 | spring morning, cherry petals |
| w2 | Europe | Roman stone arch, covered wooden bridge, drawbridge | A1 to A2 | rain, then sun |
| w3 | Africa | rope bridge over a gorge, river ferry dock, modern cable bridge | A2 to B1 | golden savanna sunset, heat haze |
| w4 | The Americas | suspension bridge in fog, rope bridge in the mountains, steel truss | B1 | fog, snow at height |
| w5 | Middle East and South Asia | many-arched stone bridge, living-root bridge, monsoon causeway | B1 to B2 | monsoon, night lanterns |

All places are fictional. Cultural facts are short, accurate, have a cited source, and are checked by a human editor (FR-09). The world bible lists topics to avoid (religion as a joke, stereotypes, politics, food mockery).

## Data model (backend)

Personal data is marked **PD**. The backend never stores an email address, a name, or a provider token.

```mermaid
erDiagram
    USERS ||--o{ IDENTITIES : "signs in with"
    USERS ||--o{ LEVEL_PROGRESS : has
    USERS ||--o| USER_FLAGS : has
    USERS {
        uuid id PK
        timestamptz created_at
        timestamptz last_seen_at
    }
    IDENTITIES {
        uuid id PK
        uuid user_id FK
        text provider "google | apple | email"
        text subject_hash "PD: HMAC-SHA256(pepper, sub or email)"
        timestamptz created_at
    }
    LEVEL_PROGRESS {
        uuid user_id PK
        text level_id PK "w1-l03"
        smallint best_stars "1..3"
        timestamptz first_completed_at
        timestamptz updated_at
    }
    USER_FLAGS {
        uuid user_id PK
        bool tutorial_done
        timestamptz updated_at
    }
    EMAIL_CODES {
        uuid id PK
        text subject_hash "PD"
        text code_hash
        smallint attempts
        timestamptz expires_at
    }
    EVENT_COUNTS {
        date day PK
        text name PK
        text level_id PK "nullable"
        int count
    }
    CLIENT_ERRORS {
        uuid id PK
        timestamptz created_at
        text app_version
        text platform
        text message "max 500 chars"
        text stack "max 4 KB, no URLs with query"
    }
```

| Table | Personal data | Retention |
| :--- | :--- | :--- |
| `users`, `identities`, `level_progress`, `user_flags` | pseudonymous ID, hashed provider subject | Until the player deletes the account. Proposal: delete accounts with no sign-in for 24 months (to confirm with the user in the privacy policy story). |
| `email_codes` | hashed email | 10 minutes; a job deletes expired rows hourly |
| `event_counts` | none (daily counts, no user ID, no device ID) | 13 months |
| `client_errors` | none by design (scrubbed) | 30 days |

Local data on the device (IndexedDB, key prefix `kcb:`): progress, settings, resume state, consent choices, and the JWT when signed in. Guest data stays on the device.

## API contract

Base path `/api`. JSON only. All bodies have Pydantic limits (max lengths, max list sizes). Body size limit 64 KB (413). Errors use fixed text.

| Method | Path | Request | Response | Auth |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/health` | none | `{"status":"healthy"}` | none |
| GET | `/api/auth/google?nonce=&platform=web\|native` | query | 302 to Google, state cookie | none |
| GET | `/api/auth/google/callback` | Google code, state | 302 to `/auth/success#token=…&nonce=…` or app deep link | state cookie |
| GET | `/api/auth/apple?nonce=&platform=` | query | 302 to Apple | none |
| POST | `/api/auth/apple/callback` | form_post: code, id_token, state | 303 as for Google. In a deletion re-confirm: revoke the Apple token, delete the account, 303 to `<auth end>/deleted` (or `<auth end>/delete-error`, account kept) | state cookie |
| GET | `/api/auth/apple/delete?ticket=` | query (10-minute deletion ticket) | 302 to Apple; state, nonce and ticket cookies | ticket |
| POST | `/api/auth/email/start` | `{"email": str<=254}` | 202 always (no account enumeration) | none, rate limited 3/15 min per email hash and 10/h per IP |
| POST | `/api/auth/email/verify` | `{"email", "code": 6 digits}` | `{"token": jwt}` or 400 | none, max 5 attempts per code |
| GET | `/api/me` | none | `{"userId", "providers": ["google"], "createdAt"}` | Bearer |
| GET | `/api/progress` | none | `{"levels":[{"levelId","bestStars","firstCompletedAt"}], "tutorialDone", "serverTime"}` | Bearer |
| PUT | `/api/progress` | `{"levels":[…] (max 500), "tutorialDone"}` | merged state, same shape as GET | Bearer |
| GET | `/api/me/export` | none | JSON file of all server data for the user | Bearer |
| DELETE | `/api/me` | `{"confirm": "DELETE", "appleRevocation"?: "skipped"}` | 204; all rows removed in one transaction. 409 `apple_reconfirm_required` for a player with an Apple identity when the server has the Apple key, unless `appleRevocation` is `"skipped"` | Bearer |
| POST | `/api/me/delete/apple` | `{"confirm": "DELETE", "nonce", "platform": "web" or "native"}` | `{"url"}` for the app to open; 409 `apple_reconfirm_not_needed` | Bearer, sign-in rate limit |
| POST | `/api/diagnostics/events` | `{"events":[{"name","levelId?"}]}` (max 50, allow-listed names) | 204 | none, opt-in on the client, rate limited |
| POST | `/api/diagnostics/errors` | `{"message","stack","appVersion","platform"}` | 204 | none, opt-in on the client, rate limited |

Merge rule on `PUT /api/progress`: for each level, `best_stars = max(server, client)`, `first_completed_at = min(server, client)`; `tutorial_done = server OR client`. The operation is commutative, associative and idempotent, so retries and many devices are safe ([ADR-0004](adr/0004-offline-first-max-merge-sync.md)). Unknown level IDs that match the pattern `^w[1-9]-l\d{2}$` are kept (future content); others return 422.

### Sign-in and sync sequence

```mermaid
sequenceDiagram
    actor P as Player (guest with local progress)
    participant App
    participant API
    participant IdP as Google / Apple / email code
    P->>App: Sign in (optional)
    App->>API: start login (nonce)
    API->>IdP: redirect / send code
    IdP-->>API: identity (sub or verified email)
    API->>API: subject_hash = HMAC(pepper, sub)<br/>find or create user
    API-->>App: JWT (30 days) + nonce check
    App->>API: PUT /api/progress (all local progress)
    API-->>App: merged progress
    App->>App: save merged progress locally
    Note over App,API: Later: on each level complete and on app resume,<br/>PUT again. Failures retry with backoff. Play never waits.
```

## AI design

- Models: none at play time (NFR-05). The running AI cost is zero.
- Content authoring: the delivery team (AI agents in this project) drafts all sentences, distractors, explanations, and facts. The user reviews and approves each world through the review pack before release. The validator blocks release of any level that is not marked `approved`. Store text and UI text must not say "written by humans" or "made without AI" ([claims-verification](#skill-map) checks this).
- Prompts, retrieval, guardrails, cost budgets: not used, because no model runs in the product. `llm-*`, `rag-*` and `responsible-ai-guardrails` skills are not used.
- Evaluation: the validator is the automated content check. The test engineer adds golden-file tests for the validator (one passing and one failing fixture per rule).

## Visual design direction

Target: "a living picture book". Each world is a painted 2.5D diorama with 5 to 7 parallax layers.

- Layers: sky gradient (shader, time of day), far silhouettes, mid scenery, water (shader), bridge (with plank anchors), character, foreground (leaves, lanterns, rails), weather particles.
- Water: displacement-map shader with reflections of the bridge, plus small ripples where the character steps.
- Weather: particle emitters per world (petals, rain, dust, snow, fireflies), GPU-instanced.
- Character: a layered vector character (head, torso, arms, legs, scarf, backpack) with a code-driven rig: walk, idle breath, look, cheer, stumble, and a "cross" run with a camera dolly. A cloth-like scarf uses a small verlet chain for life.
- Crossing moment: on level complete the camera pulls back to show all bridges of the level lit up, the crossing map letters glow in sequence, and a short music sting plays.
- Quality tiers: High (all effects, device pixel ratio up to 2), Medium (half-resolution water, fewer particles), Low (static water texture, no particles). The tier is chosen from a 2-second frame-time probe and can be changed in settings.
- Reduced motion: no parallax motion, no camera moves, cross-fade instead of walk, no particles. It follows `prefers-reduced-motion` and the in-game setting.
- Typography: one display face and one highly legible text face, both under the SIL Open Font License, self-hosted.
- Colour: each world has a palette; all text and controls meet WCAG 2.2 AA contrast on their plank or panel backgrounds. Feedback uses icon + text + motion + sound, never colour alone.

## Accessibility (NFR-04)

- The canvas is `aria-hidden`. Everything needed to play is in the DOM.
- Blanks are buttons with labels such as "Blank 2 of 5, 6 letters, crossing letter R in position 3". The choice tray is a radio group. Keys: Tab and arrows move between blanks, 1 to 4 choose an option, H uses a hint, Escape closes dialogs.
- An `aria-live="polite"` region announces results ("Correct. The bridge is filled. 3 blanks left.").
- Text size setting: 100 % to 200 % with layout reflow. Targets are at least 44 x 44 CSS px.
- Captions: every sound with meaning has a visual and text equal. TTS is an extra, never required.

## Performance budget (NFR-01)

| Budget | Value |
| :--- | :--- |
| Initial JS (gzip), app shell + core + first world | <= 350 KB |
| First world art (WebP/AVIF atlases) | <= 1.5 MB, later worlds load on demand and are cached |
| First load on fast 4G (web) | <= 5 s to playable |
| Frame rate | 60 fps target, >= 50 fps p95 on the reference devices at the auto tier |
| Memory | <= 300 MB on the reference Android device |

Reference devices (to confirm by the test engineer): iPhone 12 (iOS 17), iPhone SE 2nd gen, Samsung Galaxy A54, Google Pixel 6a, a 2019 mid-range Android (Galaxy A50). Minimum OS: iOS 16, Android 9 (API 28). Browsers: current and previous major Chrome, Safari, Firefox, Edge (NFR-07).

## Security and privacy

- Auth: guest first. Optional sign-in with Google, Apple, or a one-time email code ([ADR-0005](adr/0005-guest-first-passwordless-auth.md)). No passwords. The server makes an HS256 JWT (30 days, `sub` = user UUID). The user ID always comes from the token, never from the request body.
- Identity minimization: provider subjects and emails are stored only as an HMAC with a server pepper (`IDENTITY_PEPPER`). The email address is used once to send the code and is not stored.
- Apple App Store rule 4.8: an app that offers Google sign-in must offer an equivalent privacy-focused login. Sign in with Apple is included on iOS and web.
- Headers and limits: `api-security-hardening` (security headers, 64 KB body limit, strict CORS, Pydantic limits, OpenAPI off in production). CSP on Vercel: `default-src 'self'`; no third-party scripts; `connect-src` only the API origin.
- CORS origins: the web origin, `capacitor://localhost` (iOS), `https://localhost` (Android).
- Rate limits: in-process token buckets per IP and per subject hash for auth and diagnostics routes (pattern from `llm-cost-guard-rate-limit`, without the cost part). One backend instance.
- Data rights: export and deletion in the app and on the web (`data-deletion-privacy-rights`). Deletion removes all rows for the user in one transaction; backups expire within the provider's backup window, stated in the privacy policy.
- Consent: diagnostics are off by default; the player opts in on a settings screen with "Allow" and "No thanks" equally visible (`cookie-consent`, `form-consent`). The app sets no cookies on the web except the short-lived OAuth state cookie, which is strictly necessary.
- Age: 13+ stated at first launch and in the terms (`childrens-privacy-age-consent`); no ads, no behavioural tracking, no social features.
- Secrets: only in Render, Vercel and GitHub secrets. `.env.example` files have placeholders.

## Deployment

```mermaid
flowchart LR
    dev["story branch"] -- PR --> develop["develop<br/>(CI: lint, tests, validate content, build)"]
    develop -- "release PR (user merges)" --> main["main"]
    main --> vercel["Vercel: web app + PWA"]
    main --> render["Render: FastAPI"]
    render --> pg[("Managed Postgres")]
    main -- "tag v*" --> mobile["GitHub Actions: Android AAB + iOS IPA<br/>to Play internal track / TestFlight"]
```

| Environment | Web | API | Database |
| :--- | :--- | :--- | :--- |
| Local | Vite dev server | uvicorn | Postgres in Docker, or SQLite for quick tests |
| Preview | Vercel preview per PR (guest play only; sign-in off) | none | none |
| Production | Vercel | Render web service | Managed Postgres (Neon or Render Postgres, see ADR-0006) |

Secret names (values never in Git): `JWT_SECRET_KEY`, `IDENTITY_PEPPER`, `DATABASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `APPLE_SERVICES_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, `EMAIL_API_KEY`, `EMAIL_FROM`, `FRONTEND_URL`, `ALLOWED_ORIGINS`, `APP_DEEP_LINK_URL`; mobile signing in GitHub: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`, `PLAY_SERVICE_ACCOUNT_JSON`, `APPSTORE_CONNECT_API_KEY`, `IOS_CERTIFICATE_P12`, `IOS_PROFILE`.

Rollback: Vercel instant rollback; Render "rollback to previous deploy"; Alembic migrations are additive in release 1 (no destructive change without a two-step migration); store apps use staged rollout (Play) and phased release (App Store). Because content ships in the app, a content fix needs a new web deploy and a new store build.

Availability target for sign-in and sync (NFR-06): 99 % monthly. The game does not depend on it.

## Skill map

| Part | Installed skill | Owner role |
| :--- | :--- | :--- |
| Monorepo layout, settings, health, fetch wrapper | `fastapi-react-scaffold` | Architect |
| Google sign-in, JWT, mobile deep-link return | `google-oauth-jwt-auth` | Architect (backend), React developer (frontend parts) |
| iOS and Android apps | `capacitor-mobile-wrap` | CI/CD engineer (platform), React developer (`native.js`) |
| API baseline: headers, limits, CORS, CSP | `api-security-hardening` | Architect, CI/CD engineer (Vercel CSP) |
| Rate limits on auth and diagnostics routes | `llm-cost-guard-rate-limit` (rate-limit pattern only) | Architect |
| Account deletion and data export | `data-deletion-privacy-rights` | Architect, React developer |
| Data inventory, no PII in logs | `data-minimization` | Architect |
| Privacy policy, terms, age notice | `privacy-policy`, `terms-of-service`, `childrens-privacy-age-consent`, `business-information` | Architect |
| Diagnostics opt-in screen | `cookie-consent`, `form-consent`, `dark-pattern-prevention` | React developer |
| CI | `github-actions-ci` | CI/CD engineer |
| Backend deploy | `deploy-render-backend` | CI/CD engineer |
| Web deploy and CSP | `deploy-vercel-frontend` | CI/CD engineer |
| Test layout, fakes, browser e2e | `testing-pytest-e2e` | Test engineer |
| Test-first game core and validator | `eval-pair` | Architect with Test engineer |
| Design system, visual direction | `frontend-design` | UI developer |
| Contrast, keyboard, alt text | `color-contrast`, `keyboard-navigation`, `accessibility-alt-text` | UI developer, Test engineer (audit) |
| Fonts, art, music, SFX licences | `asset-licensing` | UI developer |
| Dependency and SDK audit | `third-party-sdk-audit` | CI/CD engineer |
| Store text and UI claims | `claims-verification` | CI/CD engineer (store listing), Architect (review) |
| Final launch audit | `production-compliance-audit` | Architect |
| Docs | `ste-docs`, `project-docs-standard` | Documentation Steward |
| Story tracking | `story-workflow` | All roles |

Not used: `llm-streaming-sse`, `rag-pinecone-per-user`, `responsible-ai-guardrails`, `voice-transcription`, `stripe-subscription-billing`, `pricing-transparency`, `refund-policy`, `review-authenticity`, `unsubscribe-mechanism`, `cookie-policy` (no non-essential cookies). New patterns with no skill: the PixiJS scene, the crossword core, the validator and layout tool, the max-merge sync, Sign in with Apple, and the email one-time code.

## File ownership

| Path | Owner role |
| :--- | :--- |
| `package.json` (root), `scripts/` | Architect |
| `backend/` (all, except the rows below) | Architect |
| `backend/tests/conftest.py`, `backend/tests/fakes.py` | Test engineer |
| `backend/render.yaml`, `backend/Procfile`, `backend/runtime.txt` | CI/CD engineer |
| `content/` (levels, schema, bible, tools, review packs) | Architect |
| `frontend/src/game/core/` (pure game logic and its unit tests) | Architect |
| `frontend/src/styles/`, `frontend/src/components/ui/`, `frontend/src/components/game/` | UI developer |
| `frontend/src/scene/` (PixiJS engine, effects, bridges, character) | UI developer |
| `frontend/src/assets/`, `frontend/public/fonts/`, `docs/assets-register.md` | UI developer |
| `frontend/src/pages/`, `hooks/`, `context/`, `services/`, `storage/`, `features/`, `i18n/`, `utils/`, `config/` | React developer |
| `frontend/src/App.jsx`, `main.jsx`, `frontend/index.html`, `frontend/package.json`, `frontend/vite.config.js`, `frontend/eslint.config.js` | React developer |
| `.github/`, `frontend/vercel.json`, `frontend/capacitor.config.json`, `frontend/android/`, `frontend/ios/`, `docs/store/` | CI/CD engineer |
| `frontend/tests/` (e2e, accessibility, performance), `docs/delivery/test-plan.md`, `test-report.md`, `a11y-report.md`, `perf-report.md` | Test engineer |
| `docs/delivery/` (architecture, ADRs, plan, `compliance-report.md`), `docs/legal/` | Architect (`state.json` is shared with the Organiser) |
| `README.md`, `CLAUDE.md`, `docs/**` (other), `CHANGELOG.md` | Documentation Steward |

Rules: unit tests live next to the code and belong to the code owner. A role that needs a new npm package asks the React developer (owner of `frontend/package.json`). The Architect makes the first version of `frontend/` in the scaffold story (S-01); after it is merged, ownership moves as shown above.

## Decisions

- [ADR-0001](adr/0001-stack-react-capacitor-fastapi.md) One React codebase with Capacitor, and a small FastAPI backend
- [ADR-0002](adr/0002-pixi-scene-with-dom-puzzle-layer.md) PixiJS scene with a DOM puzzle layer
- [ADR-0003](adr/0003-content-as-validated-json.md) Content as validated JSON in the repository
- [ADR-0004](adr/0004-offline-first-max-merge-sync.md) Offline-first progress with max-merge sync
- [ADR-0005](adr/0005-guest-first-passwordless-auth.md) Guest first, passwordless sign-in (Google, Apple, email code)
- [ADR-0006](adr/0006-hosting-vercel-render-postgres.md) Hosting on Vercel, Render and managed Postgres
- [ADR-0007](adr/0007-audio-and-on-device-tts.md) Audio with Howler and on-device TTS
- [ADR-0008](adr/0008-first-party-opt-in-diagnostics.md) First-party, opt-in diagnostics, no third-party SDKs
- [ADR-0009](adr/0009-art-pipeline-vector-plus-procedural.md) Art pipeline: team-made vector art and procedural effects (default assumed)

## Risks

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| Rich WebGL scene is slow in mobile web views | Low fps, battery drain, store reviews | Quality tiers with an auto probe; performance budget story early (S-45) on real devices; atlases and lazy world loading; pause rendering when idle |
| 50 crossword levels with valid crossings and good distractors is a large writing job | Late content, weak puzzles | Layout helper, strict validator, one story per world, review packs; content work runs in parallel with the engine from week 1 |
| User review of all content becomes the bottleneck | Release waits | Review one world at a time as each is done; validator blocks only unapproved levels on the release branch |
| App Store rejects a wrapped web app (rule 4.2) or the login set (rule 4.8) | iOS launch slips | Bundled offline content, native TTS and haptics, Sign in with Apple, no external links for login except the system sheet |
| A canvas game is hard to make accessible | WCAG 2.2 AA fails | DOM puzzle layer from day one; keyboard and screen-reader journeys in e2e; audit story S-44 |
| Art and audio quality depends on the source | "Stunning" goal not met, or licence risk | Open question Q1; asset register with proof of licence; `asset-licensing` check before release |
| On-device TTS voice quality varies | Weak pronunciation on some devices | Pick the best English voice available; show the sentence text always; test on reference devices |
| Free backend tiers sleep | Slow first sync | Play never waits; sync retries in the background; move to a paid instance if needed |
| AI-drafted content presented as human-written | Misleading claim | Wording rule in AI design; `claims-verification` on store text |

## Open questions for gate 2

| ID | Question | Recommendation | Blocks |
| :--- | :--- | :--- | :--- |
| Q1 | Source of art, music and sound: team-made vector art + procedural effects + licensed royalty-free/CC0 audio, or a commissioned illustrator/composer, or assets supplied by the user? | Default assumed (analyst, after gate 1): team-made SVG and procedural art, royalty-free or CC0 audio, asset register (ADR-0009). The user can still choose a commission; layers can be replaced without engine changes | S-19, S-20, S-22 |
| Q2 | Running budget and domain: is a small monthly cost acceptable (managed Postgres, maybe a paid Render instance), and is there a domain for the web app and the sign-in email sender? | Start on free tiers, budget for one small paid backend plan at launch; buy one domain | S-31, S-39, S-40 |
| Q3 | Sign-in set: Google + email one-time code + Sign in with Apple (Apple is needed on iOS when Google is offered, App Store rule 4.8)? | Yes to all three | S-31, S-32, S-36 |
| Q4 | Who owns the Apple Developer and Google Play accounts, and which person or company is named as the data controller and contact in the privacy policy and terms? | The user or the user's company; needed before S-38 and S-42 | S-38, S-42 |
