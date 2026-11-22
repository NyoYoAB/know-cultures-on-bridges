# Delivery plan

<!-- Written by the Solution Architect. Generated together with plan.json from one story list. The Organiser turns each story into a GitHub issue with scripts/stories.mjs. -->

Status: draft for gate 2 (2026-11-20) · 48 stories · Architecture: [architecture.md](architecture.md)

## How the work flows

```mermaid
flowchart LR
    S0["Sprint 0<br/>S-01 scaffold<br/>S-02 CI · S-03 test plan"] --> E1["E1 core + tooling<br/>S-04..S-08"]
    S0 --> E3["E3 visual engine<br/>S-14..S-22"]
    S0 --> E5["E5 accounts + sync<br/>S-29..S-38"]
    E1 --> E2["E2 content<br/>S-09..S-13 (5 worlds)"]
    E1 & E3 --> E4["E4 gameplay app<br/>S-23..S-28"]
    E4 & E5 --> E6["E6 platforms<br/>S-39..S-42"]
    E2 & E4 & E6 --> E7["E7 quality<br/>S-43..S-45"]
    E7 --> E8["E8 release<br/>S-46..S-48"]
```

Sprint 0 is sequential: S-01 first; S-02 and S-03 start when S-01 is merged. After that, the four tracks (core and content, visuals, app logic, backend) run in parallel. Content is the longest track, so world 1 starts as soon as the layout helper (S-06) and the world bible (S-08) are done. The user reviews each world when its review pack is ready, not all at the end.

## Load by role

| Role | Stories |
| :--- | :--- |
| architect | S-01, S-04, S-05, S-06, S-08, S-09, S-10, S-11, S-12, S-13, S-29, S-30, S-31, S-32, S-33, S-34, S-35, S-38, S-46 (19) |
| cicd | S-02, S-07, S-39, S-40, S-41, S-42, S-48 (7) |
| test | S-03, S-43, S-44, S-45 (4) |
| ui | S-14, S-15, S-16, S-17, S-18, S-19, S-20, S-21, S-22 (9) |
| react | S-23, S-24, S-25, S-26, S-27, S-28, S-36, S-37 (8) |
| docs | S-47 (1) |

## Story index

| ID | Story | Owner role | Skills | Depends on |
| :--- | :--- | :--- | :--- | :--- |
| S-01 | Make the monorepo scaffold | architect | `fastapi-react-scaffold` | none |
| S-02 | Make the CI pipeline | cicd | `github-actions-ci` | S-01 |
| S-03 | Write the test plan, fakes and the browser e2e harness | test | `testing-pytest-e2e` | S-01 |
| S-04 | Define the level schema and build the game core | architect | `eval-pair` | S-01 |
| S-05 | Build the crossword validator CLI | architect | `eval-pair` | S-04 |
| S-06 | Build the crossword layout helper and the review-pack export | architect | `eval-pair` | S-05 |
| S-07 | Run content validation in CI | cicd | `github-actions-ci` | S-02, S-05 |
| S-08 | Write the world bible and the writing guide | architect | none | S-01 |
| S-09 | Write world 1 levels 1 to 10 (East Asia inspired, A1) | architect | none | S-06, S-08 |
| S-10 | Write world 2 levels 1 to 10 (Europe inspired, A1 to A2) | architect | none | S-06, S-08 |
| S-11 | Write world 3 levels 1 to 10 (Africa inspired, A2 to B1) | architect | none | S-06, S-08 |
| S-12 | Write world 4 levels 1 to 10 (Americas inspired, B1) | architect | none | S-06, S-08 |
| S-13 | Write world 5 levels 1 to 10 (Middle East and South Asia inspired, B1 to B2) | architect | none | S-06, S-08 |
| S-14 | Make the design system and the UI kit | ui | `frontend-design`, `color-contrast`, `keyboard-navigation`, `asset-licensing` | S-01 |
| S-15 | Build the PixiJS scene engine with parallax, camera and quality tiers | ui | `frontend-design` | S-01 |
| S-16 | Make water, sky and weather effects | ui | `frontend-design` | S-15 |
| S-17 | Make the character rig and its animations | ui | `frontend-design`, `asset-licensing` | S-15 |
| S-18 | Render bridges with sentence plank anchors | ui | `frontend-design` | S-15 |
| S-19 | Make the art for worlds 1 and 2 | ui | `asset-licensing`, `accessibility-alt-text` | S-08, S-16, S-17, S-18 |
| S-20 | Make the art for worlds 3, 4 and 5 | ui | `asset-licensing` | S-19 |
| S-21 | Build the puzzle components | ui | `keyboard-navigation`, `color-contrast`, `accessibility-alt-text` | S-14 |
| S-22 | Choose and prepare music and sound effects | ui | `asset-licensing` | S-08 |
| S-23 | Build the app shell, routing, local storage and settings | react | `fastapi-react-scaffold`, `keyboard-navigation` | S-01, S-14 |
| S-24 | Build the level play page and the level state machine | react | `keyboard-navigation` | S-04, S-15, S-17, S-18, S-21, S-23 |
| S-25 | Build the world map and level select with unlocks | react | `keyboard-navigation` | S-24 |
| S-26 | Build the tutorial and onboarding | react | `keyboard-navigation` | S-24, S-09 |
| S-27 | Build the audio service and on-device pronunciation | react | none | S-22, S-23 |
| S-28 | Make the web app work offline as a PWA | react | `deploy-vercel-frontend` | S-23 |
| S-29 | Add the database, migrations and the progress sync API | architect | `fastapi-react-scaffold`, `data-minimization` | S-01 |
| S-30 | Add Google sign-in with JWT sessions | architect | `google-oauth-jwt-auth` | S-29 |
| S-31 | Add email one-time code sign-in | architect | `llm-cost-guard-rate-limit`, `data-minimization` | S-29 |
| S-32 | Add Sign in with Apple | architect | `google-oauth-jwt-auth` | S-30 |
| S-33 | Add account export and deletion API | architect | `data-deletion-privacy-rights` | S-29 |
| S-34 | Add the opt-in diagnostics API | architect | `data-minimization`, `llm-cost-guard-rate-limit` | S-29 |
| S-35 | Harden the API security baseline | architect | `api-security-hardening` | S-30, S-31, S-32, S-33, S-34 |
| S-36 | Build the sign-in screens and the progress sync client | react | `google-oauth-jwt-auth`, `capacitor-mobile-wrap`, `form-consent` | S-23, S-30, S-31, S-32 |
| S-37 | Build the privacy settings, consent and account deletion screens | react | `cookie-consent`, `form-consent`, `dark-pattern-prevention`, `data-deletion-privacy-rights` | S-33, S-34, S-36, S-38 |
| S-38 | Write the privacy policy, terms and age notice | architect | `privacy-policy`, `terms-of-service`, `childrens-privacy-age-consent`, `business-information`, `claims-verification` | S-29 |
| S-39 | Deploy the backend to Render with managed Postgres | cicd | `deploy-render-backend` | S-29 |
| S-40 | Deploy the web app to Vercel with a strict CSP | cicd | `deploy-vercel-frontend`, `api-security-hardening` | S-28, S-35 |
| S-41 | Wrap the app for iOS and Android with Capacitor | cicd | `capacitor-mobile-wrap` | S-28, S-36 |
| S-42 | Make the mobile build pipeline and store listings | cicd | `capacitor-mobile-wrap`, `claims-verification`, `third-party-sdk-audit` | S-41, S-38 |
| S-43 | Automate the main player journeys end to end | test | `testing-pytest-e2e` | S-25, S-26, S-36 |
| S-44 | Audit accessibility to WCAG 2.2 AA | test | `keyboard-navigation`, `color-contrast`, `accessibility-alt-text` | S-25, S-37 |
| S-45 | Test performance on the reference devices | test | `testing-pytest-e2e` | S-20, S-24, S-41 |
| S-46 | Run the production compliance audit and fix critical findings | architect | `production-compliance-audit` | S-42, S-43, S-44 |
| S-47 | Write the project documentation | docs | `ste-docs`, `project-docs-standard` | S-46 |
| S-48 | Open the release pull request | cicd | `github-actions-ci` | S-47, S-45 |

## Sprint 0 (foundation)

### S-01 Make the monorepo scaffold

**As a** developer on the team, **I want** a FastAPI and React (Vite) monorepo with safe settings, a health route, Vitest and a content folder, **so that** every teammate builds on the same layout.

- Requirements: NFR-02, NFR-08
- Owner role: architect
- Files: `package.json`, `scripts/`, `backend/`, `frontend/`, `content/README.md`
- Skills: `fastapi-react-scaffold`
- Depends on: none

Acceptance criteria:

- [ ] Given a fresh clone, when I run `npm run setup` and `npm run dev`, then the backend answers `/health` and the Vite app opens, on Windows and on Linux.
- [ ] Given production settings without `JWT_SECRET_KEY` or `IDENTITY_PEPPER`, when the backend starts, then it refuses to start.
- [ ] Given the frontend, when I run `npm test`, then Vitest runs, and `npm run lint` and `npm run build` pass.
- [ ] Given the repository, when I search it, then no secret is committed and `.env.example` files have placeholders only.

### S-02 Make the CI pipeline

**As a** team lead, **I want** lint, tests and a build on each pull request into develop, **so that** broken code never reaches develop.

- Requirements: NFR-08
- Owner role: cicd
- Files: `.github/workflows/ci.yml`
- Skills: `github-actions-ci`
- Depends on: S-01

Acceptance criteria:

- [ ] Given a pull request into develop, when CI runs, then ruff, pytest, ESLint, Vitest and the Vite build must pass.
- [ ] Given the workflow, when it is read, then permissions are read-only and dependency caches are keyed on the lock files.
- [ ] Given a failing test, when CI runs, then the check is red and the PR cannot be merged (branch protection advice written in the PR).

### S-03 Write the test plan, fakes and the browser e2e harness

**As a** test engineer, **I want** a test plan, backend fakes with no network, and a browser e2e harness, **so that** tests are fast, free, and repeatable.

- Requirements: NFR-04, NFR-08
- Owner role: test
- Files: `docs/delivery/test-plan.md`, `backend/tests/conftest.py`, `backend/tests/fakes.py`, `frontend/tests/`
- Skills: `testing-pytest-e2e`
- Depends on: S-01

Acceptance criteria:

- [ ] Given the test plan, when it is read, then it maps every FR and NFR to unit, API, e2e, accessibility, performance or manual device tests, and lists the reference devices.
- [ ] Given the backend test suite, when it runs without network access, then no test calls Google, Apple or the email service (fakes are used).
- [ ] Given `npm run test:e2e`, when it runs in CI, then it starts Vite, opens Chrome, mocks all `/api` routes, and exits non-zero on a failed check.

## E1 Game core and content tooling

### S-04 Define the level schema and build the game core

**As a** player, **I want** correct crossing, choice, hint, star and unlock rules, **so that** the game is fair and the same rules run in the app and the validator.

- Requirements: FR-01, FR-02, FR-05, FR-06, FR-07, FR-16
- Owner role: architect
- Files: `content/schema/`, `frontend/src/game/core/`
- Skills: `eval-pair`
- Depends on: S-01

Acceptance criteria:

- [ ] Given a level, when the core builds the grid, then every crossing cell maps to the right letter index of both blanks.
- [ ] Given a filled blank, when the core is asked for a crossing blank, then the shared letters are returned for display.
- [ ] Given a blank, when choices are built twice with different seeds, then the order differs, and with the same seed the order is the same.
- [ ] Given a hint, when it is used, then the first hint removes one wrong option and the second reveals one letter, and the hint count drops; with no hints left, no hint is given.
- [ ] Given 0 mistakes and 0 hints, then 3 stars; 1 or 2 (mistakes + hints), then 2 stars; more, then 1 star; and a replay keeps the best stars.
- [ ] Given completed levels, when unlocks are computed, then only the next level in content order opens, and level 10 of a world opens level 1 of the next world.
- [ ] Given the core, when `tsc --checkJs` and Vitest run, then there are no type errors and line coverage of `game/core` is at least 90 %.

### S-05 Build the crossword validator CLI

**As a** content editor, **I want** a validator that rejects broken levels, **so that** no broken crossing or ambiguous blank reaches a player.

- Requirements: FR-01, FR-02, FR-08, FR-15, NFR-09
- Owner role: architect
- Files: `content/tools/validate.mjs`, `content/tools/fixtures/`
- Skills: `eval-pair`
- Depends on: S-04

Acceptance criteria:

- [ ] Given a level with two blanks that put different letters in one cell, when the validator runs, then it fails and names the level, the blanks and the cell.
- [ ] Given a blank with 2 or 5 options, a duplicate option, an answer missing from the options, or a distractor of a different length, then the validator fails with a clear message.
- [ ] Given a crossing blank whose distractor matches the answer at every crossing cell, then the validator fails (FR-02).
- [ ] Given any level with no crossing, or a level 4 or later with a disconnected crossing graph, then the validator fails.
- [ ] Given a missing CEFR tag, fact source or distractor explanation, then the validator fails.
- [ ] Given the 5 worlds, when world averages of blanks, grid area, sentence length or CEFR rank fall from one world to the next, then the validator fails (FR-08).
- [ ] Given `--release`, when any level has `review.status` other than `approved`, then the validator fails.
- [ ] Given the fixtures folder, when tests run, then each rule has one passing and one failing fixture.

### S-06 Build the crossword layout helper and the review-pack export

**As a** content editor, **I want** a tool that places crossing words and a readable review pack, **so that** I write sentences, not coordinates, and the user can review content easily.

- Requirements: FR-15, NFR-09
- Owner role: architect
- Files: `content/tools/layout.mjs`, `content/tools/review-pack.mjs`
- Skills: `eval-pair`
- Depends on: S-05

Acceptance criteria:

- [ ] Given a draft level with sentences, answers and distractors but no coordinates, when `npm run content:layout -- <file>` runs, then it writes a compact placement that passes the validator, or explains why none exists.
- [ ] Given a world folder, when `npm run content:review -- w1` runs, then `content/review/w1.md` lists every level, sentence, answer, distractors with explanations, CEFR tag, fact and source, with a checkbox per level.
- [ ] Given the layout helper, when it runs on the fixtures, then it finishes in under 2 seconds per level.

### S-07 Run content validation in CI

**As a** team lead, **I want** content validated on every pull request and strictly on release, **so that** invalid or unapproved content never ships.

- Requirements: FR-15
- Owner role: cicd
- Files: `.github/workflows/content.yml`
- Skills: `github-actions-ci`
- Depends on: S-02, S-05

Acceptance criteria:

- [ ] Given a pull request that changes `content/` or `frontend/src/game/core/`, when CI runs, then `npm run content:validate` must pass.
- [ ] Given the release PR into main, when CI runs, then `npm run content:validate -- --release` must pass.

### S-08 Write the world bible and the writing guide

**As a** content editor, **I want** a world bible and a writing guide, **so that** all 50 levels share one voice, a clear CEFR path and respectful cultural content.

- Requirements: FR-08, FR-09, NFR-09
- Owner role: architect
- Files: `content/bible/`
- Skills: none
- Depends on: S-01

Acceptance criteria:

- [ ] Given the bible, when it is read, then it names 5 fictional worlds (region of inspiration, bridges, palette, weather, music mood) and the art direction for each.
- [ ] Given the writing guide, when it is read, then it gives the CEFR band, grammar focus, vocabulary themes, blanks per level and grid size for each world, and the rules for distractors and explanations.
- [ ] Given the cultural rules, when they are read, then they list topics to avoid, the source rules for facts, and a respectful-language checklist.
- [ ] Given the bible, when the Organiser sends it to the user, then the user approves it before world content is written past world 1.

## E2 Content (the team writes, the user reviews)

### S-09 Write world 1 levels 1 to 10 (East Asia inspired, A1)

**As a** learner, **I want** ten crossword levels in world 1 at A1, **so that** I learn words and grammar at my level while I cross the bridges.

- Requirements: FR-01, FR-02, FR-08, FR-09, FR-15, NFR-09
- Owner role: architect
- Files: `content/worlds/w1/`, `content/review/w1.md`
- Skills: none
- Depends on: S-06, S-08

Acceptance criteria:

- [ ] Given the 10 level files of world 1, when `npm run content:validate` runs, then it passes with no errors.
- [ ] Given world 1, when the levels are reviewed, then every level has a CEFR tag in the A1 band and difficulty trends upward across the world: for blanks and grid area, the average of levels 6 to 10 is at least the average of levels 1 to 5, and no level has a grid area more than 15 cells larger than the next level; sentence length stays in the world band of the writing guide.
- [ ] Given each distractor, when it is reviewed, then it has a short, kind explanation of why it is wrong.
- [ ] Given each level, when it completes, then it has one cultural fact with a cited source, and the fact follows the world bible rules.
- [ ] Given the review pack `content/review/w1.md`, when the Organiser sends it to the user, then the user can approve or comment on each level, and approved levels get `review.status = approved`.

### S-10 Write world 2 levels 1 to 10 (Europe inspired, A1 to A2)

**As a** learner, **I want** ten crossword levels in world 2 at A1 to A2, **so that** I learn words and grammar at my level while I cross the bridges.

- Requirements: FR-01, FR-02, FR-08, FR-09, FR-15, NFR-09
- Owner role: architect
- Files: `content/worlds/w2/`, `content/review/w2.md`
- Skills: none
- Depends on: S-06, S-08

Acceptance criteria:

- [ ] Given the 10 level files of world 2, when `npm run content:validate` runs, then it passes with no errors.
- [ ] Given world 2, when the levels are reviewed, then every level has a CEFR tag in the A1 to A2 band and difficulty trends upward across the world: for blanks and grid area, the average of levels 6 to 10 is at least the average of levels 1 to 5, and no level has a grid area more than 15 cells larger than the next level; sentence length stays in the world band of the writing guide.
- [ ] Given each distractor, when it is reviewed, then it has a short, kind explanation of why it is wrong.
- [ ] Given each level, when it completes, then it has one cultural fact with a cited source, and the fact follows the world bible rules.
- [ ] Given the review pack `content/review/w2.md`, when the Organiser sends it to the user, then the user can approve or comment on each level, and approved levels get `review.status = approved`.

### S-11 Write world 3 levels 1 to 10 (Africa inspired, A2 to B1)

**As a** learner, **I want** ten crossword levels in world 3 at A2 to B1, **so that** I learn words and grammar at my level while I cross the bridges.

- Requirements: FR-01, FR-02, FR-08, FR-09, FR-15, NFR-09
- Owner role: architect
- Files: `content/worlds/w3/`, `content/review/w3.md`
- Skills: none
- Depends on: S-06, S-08

Acceptance criteria:

- [ ] Given the 10 level files of world 3, when `npm run content:validate` runs, then it passes with no errors.
- [ ] Given world 3, when the levels are reviewed, then every level has a CEFR tag in the A2 to B1 band and difficulty trends upward across the world: for blanks and grid area, the average of levels 6 to 10 is at least the average of levels 1 to 5, and no level has a grid area more than 15 cells larger than the next level; sentence length stays in the world band of the writing guide.
- [ ] Given each distractor, when it is reviewed, then it has a short, kind explanation of why it is wrong.
- [ ] Given each level, when it completes, then it has one cultural fact with a cited source, and the fact follows the world bible rules.
- [ ] Given the review pack `content/review/w3.md`, when the Organiser sends it to the user, then the user can approve or comment on each level, and approved levels get `review.status = approved`.

### S-12 Write world 4 levels 1 to 10 (Americas inspired, B1)

**As a** learner, **I want** ten crossword levels in world 4 at B1, **so that** I learn words and grammar at my level while I cross the bridges.

- Requirements: FR-01, FR-02, FR-08, FR-09, FR-15, NFR-09
- Owner role: architect
- Files: `content/worlds/w4/`, `content/review/w4.md`
- Skills: none
- Depends on: S-06, S-08

Acceptance criteria:

- [ ] Given the 10 level files of world 4, when `npm run content:validate` runs, then it passes with no errors.
- [ ] Given world 4, when the levels are reviewed, then every level has a CEFR tag in the B1 band and difficulty trends upward across the world: for blanks and grid area, the average of levels 6 to 10 is at least the average of levels 1 to 5, and no level has a grid area more than 15 cells larger than the next level; sentence length stays in the world band of the writing guide.
- [ ] Given each distractor, when it is reviewed, then it has a short, kind explanation of why it is wrong.
- [ ] Given each level, when it completes, then it has one cultural fact with a cited source, and the fact follows the world bible rules.
- [ ] Given the review pack `content/review/w4.md`, when the Organiser sends it to the user, then the user can approve or comment on each level, and approved levels get `review.status = approved`.

### S-13 Write world 5 levels 1 to 10 (Middle East and South Asia inspired, B1 to B2)

**As a** learner, **I want** ten crossword levels in world 5 at B1 to B2, **so that** I learn words and grammar at my level while I cross the bridges.

- Requirements: FR-01, FR-02, FR-08, FR-09, FR-15, NFR-09
- Owner role: architect
- Files: `content/worlds/w5/`, `content/review/w5.md`
- Skills: none
- Depends on: S-06, S-08

Acceptance criteria:

- [ ] Given the 10 level files of world 5, when `npm run content:validate` runs, then it passes with no errors.
- [ ] Given world 5, when the levels are reviewed, then every level has a CEFR tag in the B1 to B2 band and difficulty trends upward across the world: for blanks and grid area, the average of levels 6 to 10 is at least the average of levels 1 to 5, and no level has a grid area more than 15 cells larger than the next level; sentence length stays in the world band of the writing guide.
- [ ] Given each distractor, when it is reviewed, then it has a short, kind explanation of why it is wrong.
- [ ] Given each level, when it completes, then it has one cultural fact with a cited source, and the fact follows the world bible rules.
- [ ] Given the review pack `content/review/w5.md`, when the Organiser sends it to the user, then the user can approve or comment on each level, and approved levels get `review.status = approved`.

## E3 Visual engine and design system

### S-14 Make the design system and the UI kit

**As a** player, **I want** a beautiful, consistent and accessible interface, **so that** the game feels polished and everyone can read and use it.

- Requirements: NFR-04, NFR-10, FR-14
- Owner role: ui
- Files: `frontend/src/styles/`, `frontend/src/components/ui/`, `frontend/public/fonts/`
- Skills: `frontend-design`, `color-contrast`, `keyboard-navigation`, `asset-licensing`
- Depends on: S-01

Acceptance criteria:

- [ ] Given the tokens, when they are read, then colour, type scale (rem based), spacing, radius, shadow and motion tokens exist, with a palette per world.
- [ ] Given every text and control token pair, when contrast is checked, then text is at least 4.5:1 (large text 3:1) and UI parts and focus rings are at least 3:1.
- [ ] Given the UI kit (Button, IconButton, Toggle, Slider, Dialog, Sheet, Stars, Toast), when used with a keyboard, then focus is visible, dialogs trap and return focus, and targets are at least 44 x 44 px.
- [ ] Given text size 200 %, when any kit component renders, then nothing is cut off or overlaps.
- [ ] Given the fonts, when they are checked, then they are self-hosted under the SIL Open Font License and listed in `docs/assets-register.md`.

### S-15 Build the PixiJS scene engine with parallax, camera and quality tiers

**As a** player, **I want** a smooth, deep 2.5D world behind the puzzle, **so that** the game feels alive and runs well on my phone.

- Requirements: FR-03, NFR-01, NFR-04
- Owner role: ui
- Files: `frontend/src/scene/engine/`
- Skills: `frontend-design`
- Depends on: S-01

Acceptance criteria:

- [ ] Given the engine API (`loadWorld`, `showBridge`, `walkTo`, `stumble`, `celebrate`, `setQuality`, `setReducedMotion`, `onAnchors`), when a page calls it, then no Pixi object leaks into React code.
- [ ] Given 5 to 7 parallax layers, when the camera pans, then layers move at different speeds and the frame time stays under 16.7 ms on a desktop and at the auto tier on the reference phones.
- [ ] Given a 2-second frame-time probe, when it ends, then the engine picks high, medium or low, and the player can override it.
- [ ] Given reduced motion, when it is on, then parallax motion, camera moves and particles stop and transitions are cross-fades.
- [ ] Given the tab is hidden or the scene is idle, when nothing moves, then rendering pauses.
- [ ] Given the canvas, when the accessibility tree is read, then the canvas is hidden from assistive technology.

### S-16 Make water, sky and weather effects

**As a** player, **I want** living water, skies and weather, **so that** each world feels like a real place at a real moment.

- Requirements: FR-03, NFR-01
- Owner role: ui
- Files: `frontend/src/scene/effects/`
- Skills: `frontend-design`
- Depends on: S-15

Acceptance criteria:

- [ ] Given a world, when it loads, then the water has displacement ripples and a reflection of the bridge, and the sky has a gradient for the world time of day.
- [ ] Given a weather preset (petals, rain, dust, snow, fireflies, fog), when it is active, then particles are GPU friendly and their count follows the quality tier.
- [ ] Given the low tier or reduced motion, when the scene shows, then water is a still texture and there are no particles.

### S-17 Make the character rig and its animations

**As a** player, **I want** a charming character that walks, cheers and stumbles, **so that** every right answer feels like progress.

- Requirements: FR-03, FR-04
- Owner role: ui
- Files: `frontend/src/scene/character/`
- Skills: `frontend-design`, `asset-licensing`
- Depends on: S-15

Acceptance criteria:

- [ ] Given the character, when it is idle, walks, cheers, stumbles or runs across, then each animation loops or ends smoothly with no foot sliding at walk speed.
- [ ] Given `walkTo(anchor)`, when it is called, then the character walks along the bridge path (also on arches and slopes) and resolves a promise on arrival.
- [ ] Given reduced motion, when the character moves, then it fades to the new place.

### S-18 Render bridges with sentence plank anchors

**As a** player, **I want** sentences shown on the planks of real-looking bridges, **so that** the puzzle and the world feel like one thing.

- Requirements: FR-01, FR-03
- Owner role: ui
- Files: `frontend/src/scene/bridges/`
- Skills: `frontend-design`
- Depends on: S-15

Acceptance criteria:

- [ ] Given a bridge type from the bible (at least: stone arch, wooden zigzag, rope, suspension, covered wooden, many-arched stone), when it renders, then it has deck, rails, supports and shadow layers.
- [ ] Given a sentence, when the bridge shows, then the engine emits anchor rectangles in screen coordinates for the sentence and each blank, updated when the camera moves or the window resizes.
- [ ] Given a filled blank, when `lightPlank(blankId)` is called, then the plank glows and the effect is not colour-only (shape and motion change too).

### S-19 Make the art for worlds 1 and 2

**As a** player, **I want** beautiful scenes for the first two worlds, **so that** the first impression is stunning.

- Requirements: FR-03, FR-09, NFR-01
- Owner role: ui
- Files: `frontend/src/assets/worlds/w1/`, `frontend/src/assets/worlds/w2/`
- Skills: `asset-licensing`, `accessibility-alt-text`
- Depends on: S-08, S-16, S-17, S-18

Acceptance criteria:

- [ ] Given worlds 1 and 2, when they load, then each has sky, far, mid, water, bridge and foreground layers in the world palette from the bible, as WebP or AVIF atlases at 1x and 2x.
- [ ] Given world 1, when the first level loads on fast 4G, then its art is at most 1.5 MB.
- [ ] Given every asset, when the register is checked, then it has a source and licence row in `docs/assets-register.md`.

### S-20 Make the art for worlds 3, 4 and 5

**As a** player, **I want** beautiful scenes for worlds 3 to 5, **so that** every world feels new and worth reaching.

- Requirements: FR-03, FR-09, NFR-01
- Owner role: ui
- Files: `frontend/src/assets/worlds/w3/`, `frontend/src/assets/worlds/w4/`, `frontend/src/assets/worlds/w5/`
- Skills: `asset-licensing`
- Depends on: S-19

Acceptance criteria:

- [ ] Given worlds 3, 4 and 5, when they load, then each has the full layer set, its own weather preset and its bridge types from the bible.
- [ ] Given a world after world 1, when it is first opened, then its art loads on demand and is cached for offline play.
- [ ] Given every asset, when the register is checked, then it has a source and licence row.

### S-21 Build the puzzle components

**As a** player, **I want** clear sentence planks, blanks, word choices, a crossing map and kind feedback, **so that** I always know what to do and how I did.

- Requirements: FR-01, FR-02, FR-04, FR-06, FR-07, NFR-04
- Owner role: ui
- Files: `frontend/src/components/game/`
- Skills: `keyboard-navigation`, `color-contrast`, `accessibility-alt-text`
- Depends on: S-14

Acceptance criteria:

- [ ] Given a sentence with blanks, when it renders, then each blank is a button with letter slots, shows crossing letters already known, and has a label such as "Blank 2 of 5, 6 letters, letter R in position 3".
- [ ] Given the choice tray, when it shows 3 or 4 words, then it is a radio group usable with arrows, numbers 1 to 4, touch and a screen reader.
- [ ] Given the crossing map, when blanks are filled, then letters appear in the grid and crossings are marked with a shape, not only colour.
- [ ] Given feedback for right and wrong answers, when it shows, then it has an icon, text and motion, and the text is sent to an `aria-live` region.
- [ ] Given the result screen, when a level completes, then it shows stars (with text, for example "2 of 3 stars"), the cultural fact, and Next, Replay and Map buttons.
- [ ] Given Storybook-like demo pages in development, when the test engineer opens them, then every component state can be seen.

### S-22 Choose and prepare music and sound effects

**As a** player, **I want** music for each world and satisfying sounds, **so that** crossing a bridge feels rewarding.

- Requirements: FR-13
- Owner role: ui
- Files: `frontend/src/assets/audio/`, `docs/assets-register.md`
- Skills: `asset-licensing`
- Depends on: S-08

Acceptance criteria:

- [ ] Given each world, when its music is chosen, then there is one seamless loop that matches the mood in the bible.
- [ ] Given the effects list (select, correct, wrong, hint, walk step, crossing sting, star, unlock, button), when it is prepared, then all effects are in one audio sprite with loudness normalised.
- [ ] Given every audio file, when the register is checked, then it has a source, a licence that allows use in free store apps, and proof.

## E4 Gameplay app

### S-23 Build the app shell, routing, local storage and settings

**As a** player, **I want** an app that opens fast, remembers my settings and progress, and works as a guest, **so that** I can start playing at once.

- Requirements: FR-10, FR-14, FR-16, NFR-10
- Owner role: react
- Files: `frontend/src/App.jsx`, `frontend/src/pages/`, `frontend/src/context/`, `frontend/src/storage/`, `frontend/src/hooks/useSettings.js`, `frontend/src/i18n/`
- Skills: `fastapi-react-scaffold`, `keyboard-navigation`
- Depends on: S-01, S-14

Acceptance criteria:

- [ ] Given a new player, when the app opens, then the home page offers Play with no account and a 13+ notice is shown once.
- [ ] Given settings for text size, reduced motion, quality, music, effects, voice and haptics, when one changes, then it applies at once and is saved in IndexedDB.
- [ ] Given the OS asks for reduced motion, when the app starts the first time, then the reduced-motion setting is on.
- [ ] Given all UI text, when it is read in code, then it comes from an English message file, not hard-coded strings.
- [ ] Given routes for home, world map, level, settings, privacy and legal pages, when a deep link is opened, then the right page shows.

### S-24 Build the level play page and the level state machine

**As a** learner, **I want** to select blanks, choose words, see crossings fill and watch my character cross, **so that** learning feels like a journey.

- Requirements: FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-16
- Owner role: react
- Files: `frontend/src/features/level/`, `frontend/src/hooks/useLevel.js`
- Skills: `keyboard-navigation`
- Depends on: S-04, S-15, S-17, S-18, S-21, S-23

Acceptance criteria:

- [ ] Given a level, when it loads, then the bridge scene shows, sentences sit on the plank anchors, and the character waits at the first unfilled blank.
- [ ] Given a correct choice, then the blank fills, shared letters appear in crossing blanks, the character walks to the next blank or bridge, and positive feedback plays.
- [ ] Given a wrong choice, then the character does not advance, gentle feedback with the explanation shows, the option is struck out, and the player can retry.
- [ ] Given hints, when the player uses one, then the core hint rule applies and the counter drops.
- [ ] Given the last blank is correct, then the crossing celebration plays, stars are computed, progress is saved, and the next level unlocks.
- [ ] Given the player leaves mid-level, when they return, then they can resume (same seed, fills, mistakes and hints) or restart.
- [ ] Given only a keyboard, when the player plays a full level, then every action works without a mouse.

### S-25 Build the world map and level select with unlocks

**As a** player, **I want** a map of worlds and levels with my stars and locks, **so that** I see my progress and where to go next.

- Requirements: FR-05, FR-06, FR-16
- Owner role: react
- Files: `frontend/src/features/map/`
- Skills: `keyboard-navigation`
- Depends on: S-24

Acceptance criteria:

- [ ] Given progress, when the map opens, then 5 worlds and their levels show with stars and locked states, and the next playable level is in focus.
- [ ] Given a locked level, when the player opens it, then it does not open and a message says which level to finish first.
- [ ] Given the last level of a world is complete, when the map opens, then the next world unlocks with a short reveal (a fade with reduced motion).

### S-26 Build the tutorial and onboarding

**As a** first-time player, **I want** short guided steps in level 1, **so that** I learn to select, choose, cross and use a hint in under a minute.

- Requirements: FR-12
- Owner role: react
- Files: `frontend/src/features/tutorial/`
- Skills: `keyboard-navigation`
- Depends on: S-24, S-09

Acceptance criteria:

- [ ] Given a first-time player, when level 1 starts, then guided steps show how to select a blank, choose a word, cross and use a hint, with a Skip button.
- [ ] Given the tutorial was finished or skipped, when the player returns, then it does not show again, and settings offer "Replay tutorial".
- [ ] Given a screen reader, when the tutorial runs, then each step is announced and focus moves to the target.

### S-27 Build the audio service and on-device pronunciation

**As a** learner, **I want** music, sounds and spoken sentences that I can turn off, **so that** I hear correct English and enjoy the game.

- Requirements: FR-13, NFR-05
- Owner role: react
- Files: `frontend/src/services/audio/`
- Skills: none
- Depends on: S-22, S-23

Acceptance criteria:

- [ ] Given the first user gesture, when audio starts, then world music cross-fades and effects play from the sprite.
- [ ] Given music, effects or voice is turned off, then that audio stops at once and the choice is remembered.
- [ ] Given a completed sentence, when the player taps the speak control, then the sentence is spoken with the best English voice on the device (Web Speech on web and iOS, the TTS plugin on Android).
- [ ] Given no English voice, when the sentence completes, then the speak control is hidden and the text stays visible.
- [ ] Given the app goes to the background, when it returns, then music resumes only if it was on.

### S-28 Make the web app work offline as a PWA

**As a** player on a train, **I want** to keep playing with no network, **so that** my daily practice does not stop.

- Requirements: FR-11, NFR-06
- Owner role: react
- Files: `frontend/vite.config.js`, `frontend/src/services/pwa/`
- Skills: `deploy-vercel-frontend`
- Depends on: S-23

Acceptance criteria:

- [ ] Given the web app was loaded once, when the device is offline, then the app shell, all level content and the art of visited worlds load from the cache, and all levels can be played.
- [ ] Given a new version is deployed, when the player opens the app, then a quiet "Update ready" prompt shows and never interrupts a level.
- [ ] Given the service worker, when it caches, then it never caches `/api/` responses.

## E5 Accounts, sync and privacy

### S-29 Add the database, migrations and the progress sync API

**As a** signed-in player, **I want** my progress saved on the server and merged from all my devices, **so that** I never lose stars when I change device.

- Requirements: FR-10, FR-11, NFR-02, NFR-03
- Owner role: architect
- Files: `backend/app/db/`, `backend/app/models/`, `backend/alembic/`, `backend/app/routers/progress.py`, `backend/app/services/progress.py`, `backend/tests/test_progress.py`
- Skills: `fastapi-react-scaffold`, `data-minimization`
- Depends on: S-01

Acceptance criteria:

- [ ] Given the models, when Alembic runs on an empty Postgres, then tables `users`, `identities`, `level_progress`, `user_flags`, `email_codes`, `event_counts`, `client_errors` exist as in the architecture.
- [ ] Given `PUT /api/progress` with stars for a level, when the server has a higher value, then the higher value is kept; the merge is idempotent and order does not matter (property test).
- [ ] Given a request with a user ID in the body, when it is processed, then the ID from the token is used and the body ID is ignored.
- [ ] Given more than 500 levels or a bad level ID or stars outside 1 to 3, then the API returns 422.
- [ ] Given no token or a bad token, then the API returns 401 with fixed text.

### S-30 Add Google sign-in with JWT sessions

**As a** player, **I want** to sign in with Google on web and in the apps, **so that** my progress follows me.

- Requirements: FR-10, NFR-02
- Owner role: architect
- Files: `backend/app/routers/auth_google.py`, `backend/app/services/google_auth.py`, `backend/app/services/tokens.py`, `backend/app/dependencies.py`, `backend/tests/test_auth_google.py`
- Skills: `google-oauth-jwt-auth`
- Depends on: S-29

Acceptance criteria:

- [ ] Given the Google flow, when the callback has a bad state cookie or nonce, then sign-in fails with fixed text.
- [ ] Given a successful sign-in, then the identity is stored only as an HMAC of the Google subject, and a JWT with the user UUID returns in the URL fragment (web) or the deep link (native).
- [ ] Given the same Google account signs in twice, then the same user is found.
- [ ] Given `frontend/vercel.json` needs the `/api/auth/*` rewrite, when this story is done, then the CI/CD engineer is asked to add it in S-40.

### S-31 Add email one-time code sign-in

**As a** player without Google, **I want** to sign in with a code sent to my email, **so that** I do not need a password or a Google account.

- Requirements: FR-10, NFR-02, NFR-03
- Owner role: architect
- Files: `backend/app/routers/auth_email.py`, `backend/app/services/email_codes.py`, `backend/app/services/mailer.py`, `backend/app/services/rate_limit.py`, `backend/tests/test_auth_email.py`
- Skills: `llm-cost-guard-rate-limit`, `data-minimization`
- Depends on: S-29

Acceptance criteria:

- [ ] Given `POST /api/auth/email/start`, when it is called for any address, then it returns 202, and a code is sent only through the mailer (a fake in tests).
- [ ] Given the code, when it is stored, then only a hash is stored, it expires in 10 minutes, and after 5 wrong tries it is dead.
- [ ] Given more than 3 starts in 15 minutes for one address or 10 per hour for one IP, then the API returns 429 with Retry-After.
- [ ] Given the database and logs, when they are searched after a sign-in, then the email address is not in them.

### S-32 Add Sign in with Apple

**As a** iPhone player, **I want** to sign in with Apple and hide my email, **so that** I keep my privacy and the iOS app meets App Store rules.

- Requirements: FR-10, FR-17, NFR-02, NFR-11
- Owner role: architect
- Files: `backend/app/routers/auth_apple.py`, `backend/app/services/apple_auth.py`, `backend/tests/test_auth_apple.py`
- Skills: `google-oauth-jwt-auth`
- Depends on: S-30

Acceptance criteria:

- [ ] Given the Apple flow with `form_post`, when the callback arrives, then the state and nonce are checked and the `id_token` is verified against Apple public keys (cached).
- [ ] Given a successful sign-in, then the identity is stored only as an HMAC of the Apple subject and a JWT returns as in the Google flow.
- [ ] Given a forged or expired `id_token`, then sign-in fails with fixed text.

### S-33 Add account export and deletion API

**As a** signed-in player, **I want** to download or delete all my server data, **so that** I control my data.

- Requirements: FR-10, NFR-03
- Owner role: architect
- Files: `backend/app/routers/me.py`, `backend/tests/test_me.py`
- Skills: `data-deletion-privacy-rights`
- Depends on: S-29

Acceptance criteria:

- [ ] Given `GET /api/me/export`, then the response holds all rows for the user and nothing about other users.
- [ ] Given `DELETE /api/me` with confirmation, then all rows for the user are removed in one transaction and the old token no longer works.
- [ ] Given deletion, when the logs are checked, then a deletion record has no personal data.

### S-34 Add the opt-in diagnostics API

**As a** product team, **I want** anonymous daily counts and scrubbed error reports from players who opt in, **so that** we find hard levels and bugs without tracking anyone.

- Requirements: NFR-03, NFR-08
- Owner role: architect
- Files: `backend/app/routers/diagnostics.py`, `backend/app/services/diagnostics.py`, `backend/tests/test_diagnostics.py`
- Skills: `data-minimization`, `llm-cost-guard-rate-limit`
- Depends on: S-29

Acceptance criteria:

- [ ] Given allow-listed events, when they are posted, then only daily counts by name and level ID are stored; unknown names return 422.
- [ ] Given an error report, when it is stored, then it is truncated and kept for at most 30 days by a cleanup job.
- [ ] Given these routes, when they are called too often from one IP, then 429 is returned.
- [ ] Given any diagnostics row, when it is read, then it has no user ID, device ID or IP address.

### S-35 Harden the API security baseline

**As a** player, **I want** an API that is safe by default, **so that** my account and progress are protected.

- Requirements: NFR-02
- Owner role: architect
- Files: `backend/app/main.py`, `backend/app/middleware/`, `backend/tests/test_security.py`
- Skills: `api-security-hardening`
- Depends on: S-30, S-31, S-32, S-33, S-34

Acceptance criteria:

- [ ] Given any response, then security headers are set and OpenAPI docs are off in production.
- [ ] Given a body over 64 KB, then the API returns 413.
- [ ] Given a request from an origin not in the allow list (web origin, `capacitor://localhost`, `https://localhost`), then CORS blocks it.
- [ ] Given every request model, then all strings and lists have maximum lengths.
- [ ] Given the sign-in routes (`/api/auth/google`, `/api/auth/google/callback`, and later Apple), when one IP calls them more than 30 times in 15 minutes, then the API returns 429 with Retry-After (uses `services/rate_limit.py` from S-31).
- [ ] Given any log line (app, uvicorn, host), then it holds no OAuth code, state, nonce, token, or email address.

### S-36 Build the sign-in screens and the progress sync client

**As a** player, **I want** to sign in when I want, keep my guest progress, and sync quietly, **so that** I can move between devices without losing anything.

- Requirements: FR-10, FR-11, FR-14
- Owner role: react
- Files: `frontend/src/features/account/`, `frontend/src/services/sync/`, `frontend/src/hooks/useAuth.js`, `frontend/src/utils/native.js`, `frontend/src/utils/api.js`
- Skills: `google-oauth-jwt-auth`, `capacitor-mobile-wrap`, `form-consent`
- Depends on: S-23, S-30, S-31, S-32

Acceptance criteria:

- [ ] Given a guest with progress, when they sign in with Google, Apple or an email code, then local and server progress merge with the higher values kept.
- [ ] Given a signed-in player completes a level offline, when the network returns, then the sync runs with backoff and play never waits for it.
- [ ] Given the native app, when sign-in runs, then it opens the system browser and returns by deep link, with the nonce in `localStorage`.
- [ ] Given the token expires, when an API call returns 401, then the player is signed out quietly and keeps playing as a guest with local data.
- [ ] Given the sign-in sheet, when it shows, then "Not now" is as easy as signing in, and the 13+ and privacy notice links are visible.

### S-37 Build the privacy settings, consent and account deletion screens

**As a** player, **I want** to choose diagnostics, read the legal pages, and export or delete my account, **so that** I am in control of my data.

- Requirements: NFR-03, FR-10, FR-14
- Owner role: react
- Files: `frontend/src/features/privacy/`, `frontend/src/services/diagnostics/`
- Skills: `cookie-consent`, `form-consent`, `dark-pattern-prevention`, `data-deletion-privacy-rights`
- Depends on: S-33, S-34, S-36, S-38

Acceptance criteria:

- [ ] Given diagnostics are off by default, when the player opens privacy settings, then "Allow" and "No thanks" have equal weight, and no event or error is sent before "Allow".
- [ ] Given the player changes the choice, then it applies at once and is saved with a version and date.
- [ ] Given a signed-in player, when they choose Export, then they get a JSON file (a share sheet on mobile); when they choose Delete and confirm, then server data is deleted and the app returns to guest mode.
- [ ] Given the legal pages, when they open, then the privacy policy, terms and age notice from `docs/legal/` render offline.

### S-38 Write the privacy policy, terms and age notice

**As a** player, **I want** clear and true legal pages, **so that** I know what the game does with my data.

- Requirements: NFR-03, NFR-11
- Owner role: architect
- Files: `docs/legal/`
- Skills: `privacy-policy`, `terms-of-service`, `childrens-privacy-age-consent`, `business-information`, `claims-verification`
- Depends on: S-29

Acceptance criteria:

- [ ] Given the privacy policy, when it is compared with the code, then every data item, processor (hosting, database, email, sign-in providers), retention and right in the architecture is listed and nothing else.
- [ ] Given the terms, then they state the 13+ age rule, free use with no ads, and the content licence.
- [ ] Given controller identity and contact facts, when they are missing, then the pages keep a clearly marked TODO that blocks the release check, and the Organiser asks the user.

## E6 Platforms and deployment

### S-39 Deploy the backend to Render with managed Postgres

**As a** team lead, **I want** the API and database running in production, **so that** signed-in players can sync.

- Requirements: NFR-06, NFR-02
- Owner role: cicd
- Files: `backend/render.yaml`, `backend/Procfile`, `backend/runtime.txt`
- Skills: `deploy-render-backend`
- Depends on: S-29

Acceptance criteria:

- [ ] Given the Blueprint, when it is applied, then the API starts on `$PORT`, the health check passes, and migrations run before start.
- [ ] Given secrets, when they are set, then they are only in Render (names as in the architecture), and `JWT_SECRET_KEY` and `IDENTITY_PEPPER` are generated.
- [ ] Given a bad deploy, when rollback is needed, then the runbook in the PR says how to roll back the service.

### S-40 Deploy the web app to Vercel with a strict CSP

**As a** web player, **I want** a fast, safe web app, **so that** I can play in any modern browser.

- Requirements: FR-17, NFR-01, NFR-02, NFR-07
- Owner role: cicd
- Files: `frontend/vercel.json`
- Skills: `deploy-vercel-frontend`, `api-security-hardening`
- Depends on: S-28, S-35

Acceptance criteria:

- [ ] Given `vercel.json`, then SPA fallback skips `/api/`, `/api/auth/*` is rewritten to the backend, and security headers and a CSP with no third-party sources are set.
- [ ] Given a deep link such as `/world/w2`, when it opens, then the app loads (no blank page).
- [ ] Given a preview deployment, when it opens, then guest play works and sign-in is turned off.

### S-41 Wrap the app for iOS and Android with Capacitor

**As a** mobile player, **I want** store apps for iPhone and Android, **so that** I can install the game and play offline.

- Requirements: FR-17, FR-11, FR-13
- Owner role: cicd
- Files: `frontend/capacitor.config.json`, `frontend/android/`, `frontend/ios/`
- Skills: `capacitor-mobile-wrap`
- Depends on: S-28, S-36

Acceptance criteria:

- [ ] Given the Capacitor projects, when they build, then the app runs with bundled content and plays offline on an Android and an iOS device.
- [ ] Given the URL scheme, when sign-in returns, then the deep link opens the app and completes sign-in.
- [ ] Given the TTS and haptics plugins, when they are used on a device, then sentences are spoken and haptics fire.
- [ ] Given the app icon and splash screen, then they are made from the UI developer assets for all required sizes.

### S-42 Make the mobile build pipeline and store listings

**As a** team lead, **I want** signed store builds and complete listings, **so that** the apps can be submitted to both stores.

- Requirements: NFR-11, FR-17
- Owner role: cicd
- Files: `.github/workflows/mobile.yml`, `docs/store/`
- Skills: `capacitor-mobile-wrap`, `claims-verification`, `third-party-sdk-audit`
- Depends on: S-41, S-38

Acceptance criteria:

- [ ] Given a tag `v*`, when the workflow runs, then it builds a signed Android AAB and an iOS archive with secrets from GitHub, and uploads to the Play internal track and TestFlight.
- [ ] Given `docs/store/`, then it holds the listing text, screenshots for the required sizes, privacy labels (Apple) and Data safety form (Google), and the age rating answers.
- [ ] Given the listing text, when claims are checked, then every claim has evidence and no text says the content was written without AI.
- [ ] Given the SDK audit, then every native and npm dependency is listed with what data it sends (expected: none).

## E7 Quality

### S-43 Automate the main player journeys end to end

**As a** team lead, **I want** the main journeys tested in a real browser on each PR, **so that** regressions are caught before merge.

- Requirements: FR-01, FR-02, FR-04, FR-05, FR-10, FR-11, FR-12, FR-16
- Owner role: test
- Files: `frontend/tests/journeys/`
- Skills: `testing-pytest-e2e`
- Depends on: S-25, S-26, S-36

Acceptance criteria:

- [ ] Given journey 1, when the e2e runs, then a guest finishes the tutorial level, gets stars, and level 2 unlocks.
- [ ] Given journey 3, then a wrong choice shows the explanation and does not advance, and a retry with the right choice advances.
- [ ] Given journey 6, when the browser goes offline, then the player completes a level, and after going online a sync request is sent (mocked API).
- [ ] Given journey 2, then a guest signs in (mocked) and the merged progress shows the higher values.
- [ ] Given a locked level, when it is opened by URL, then it does not open.

### S-44 Audit accessibility to WCAG 2.2 AA

**As a** player with assistive technology, **I want** to play a full level with only the keyboard or a screen reader, **so that** the game is for everyone.

- Requirements: NFR-04, FR-04, FR-13, FR-14
- Owner role: test
- Files: `frontend/tests/a11y/`, `docs/delivery/a11y-report.md`
- Skills: `keyboard-navigation`, `color-contrast`, `accessibility-alt-text`
- Depends on: S-25, S-37

Acceptance criteria:

- [ ] Given every page, when axe-core runs in the browser, then there are no serious or critical violations.
- [ ] Given journey 5, when a tester plays a full level with only the keyboard (web) and with VoiceOver and TalkBack (apps), then the level completes and the steps are recorded.
- [ ] Given text size 200 % and reduced motion, when a level is played, then nothing is cut off and nothing moves except essential fades.
- [ ] Given findings, when they are found, then each one is filed to the owner role with the WCAG criterion.

### S-45 Test performance on the reference devices

**As a** mobile player, **I want** a smooth game that loads fast, **so that** the visuals feel stunning, not slow.

- Requirements: NFR-01, NFR-07
- Owner role: test
- Files: `frontend/tests/perf/`, `docs/delivery/perf-report.md`
- Skills: `testing-pytest-e2e`
- Depends on: S-20, S-24, S-41

Acceptance criteria:

- [ ] Given the web build on throttled fast 4G, when the first level loads, then it is playable within 5 seconds and the initial JS is at most 350 KB gzip.
- [ ] Given each reference device, when a level is played for 2 minutes, then p95 frame rate is at least 50 fps at the auto tier and memory stays under 300 MB on Android.
- [ ] Given a budget miss, when it is found, then an issue is filed with a trace and the owner role.

## E8 Release

### S-46 Run the production compliance audit and fix critical findings

**As a** team lead, **I want** a compliance audit of the finished app, **so that** we launch without known critical or high risks.

- Requirements: NFR-02, NFR-03, NFR-04, NFR-11
- Owner role: architect
- Files: `docs/delivery/compliance-report.md`
- Skills: `production-compliance-audit`
- Depends on: S-42, S-43, S-44

Acceptance criteria:

- [ ] Given the integration branch, when the audit runs, then a report lists findings with severity and evidence.
- [ ] Given critical and high findings, when the audit ends, then each one is fixed by its owner role or accepted in writing by the user through the Organiser.

### S-47 Write the project documentation

**As a** new developer or content editor, **I want** clear, current docs, **so that** I can run, change, write content for and release the game.

- Requirements: NFR-08
- Owner role: docs
- Files: `README.md`, `CLAUDE.md`, `docs/`, `CHANGELOG.md`
- Skills: `ste-docs`, `project-docs-standard`
- Depends on: S-46

Acceptance criteria:

- [ ] Given the docs, when a fresh reader follows them, then they can set up, run, test, add a level, validate it and deploy.
- [ ] Given every doc, when it is checked, then it is in ASD-STE100 style with Mermaid diagrams and matches the code.

### S-48 Open the release pull request

**As a** user, **I want** one release PR from develop into main with evidence, **so that** I can review and merge the first release.

- Requirements: FR-17, NFR-08, NFR-11
- Owner role: cicd
- Files: `.github/release-notes.md`
- Skills: `github-actions-ci`
- Depends on: S-47, S-45

Acceptance criteria:

- [ ] Given the release PR, when CI runs, then all checks pass, including `content:validate --release`.
- [ ] Given the PR body, when it is read, then it links the test report, accessibility, performance and compliance reports, and the store readiness checklist.

## Requirement coverage

| Requirement | Stories |
| :--- | :--- |
| FR-01 | S-04, S-05, S-09, S-10, S-11, S-12, S-13, S-18, S-21, S-24, S-43 |
| FR-02 | S-04, S-05, S-09, S-10, S-11, S-12, S-13, S-21, S-24, S-43 |
| FR-03 | S-15, S-16, S-17, S-18, S-19, S-20, S-24 |
| FR-04 | S-17, S-21, S-24, S-43, S-44 |
| FR-05 | S-04, S-24, S-25, S-43 |
| FR-06 | S-04, S-21, S-24, S-25 |
| FR-07 | S-04, S-21, S-24 |
| FR-08 | S-05, S-08, S-09, S-10, S-11, S-12, S-13 |
| FR-09 | S-08, S-09, S-10, S-11, S-12, S-13, S-19, S-20 |
| FR-10 | S-23, S-29, S-30, S-31, S-32, S-33, S-36, S-37, S-43 |
| FR-11 | S-28, S-29, S-36, S-41, S-43 |
| FR-12 | S-26, S-43 |
| FR-13 | S-22, S-27, S-41, S-44 |
| FR-14 | S-14, S-23, S-36, S-37, S-44 |
| FR-15 | S-05, S-06, S-07, S-09, S-10, S-11, S-12, S-13 |
| FR-16 | S-04, S-23, S-24, S-25, S-43 |
| FR-17 | S-32, S-40, S-41, S-42, S-48 |
| NFR-01 | S-15, S-16, S-19, S-20, S-40, S-45 |
| NFR-02 | S-01, S-29, S-30, S-31, S-32, S-35, S-39, S-40, S-46 |
| NFR-03 | S-29, S-31, S-33, S-34, S-37, S-38, S-46 |
| NFR-04 | S-03, S-14, S-15, S-21, S-44, S-46 |
| NFR-05 | S-27 |
| NFR-06 | S-28, S-39 |
| NFR-07 | S-40, S-45 |
| NFR-08 | S-01, S-02, S-03, S-34, S-47, S-48 |
| NFR-09 | S-05, S-06, S-08, S-09, S-10, S-11, S-12, S-13 |
| NFR-10 | S-14, S-23 |
| NFR-11 | S-32, S-38, S-42, S-46, S-48 |
