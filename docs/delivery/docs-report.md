# Documentation report

Made 2026-11-29T05:00:19.156Z by `docs-check.mjs` with Mermaid render.

| Docs | Errors | Warnings | Prose words | Mermaid diagrams | Words per diagram |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 48 | 210 | 1415 | 34327 | 21 | 1635 |

## Exemptions from the STE sentence-length rule

Decision of the Organiser. These files keep their wording. The sentence-length errors in them are known and accepted.

| Files | Reason |
| :--- | :--- |
| `docs/legal/*` | Owner drafts. The app renders them. Only the owner changes the text. |
| `docs/delivery/*` records (requirements, ADRs, plan, state, test and docs reports) | Design and decision records. A rewrite could change a decision. |
| `content/review/*` | Generated review packs for the owner. |
| `compliance/REPORT.md` | Generated audit report. It quotes other files. |

The Mermaid error at `docs/delivery/architecture.md` (sign-in sequence) is fixed: a semicolon in a Note ended the statement.

## Files

| File | Errors | Warnings | Words | Diagrams |
| :--- | ---: | ---: | ---: | ---: |
| `.github/pull_request_template.md` | 0 | 0 | 33 | 0 |
| `CLAUDE.md` | 0 | 2 | 141 | 0 |
| `README.md` | 0 | 17 | 561 | 1 |
| `compliance/REPORT.md` | 47 | 337 | 176 | 0 |
| `content/README.md` | 0 | 1 | 34 | 0 |
| `content/bible/worlds.md` | 0 | 25 | 982 | 1 |
| `content/bible/writing-guide.md` | 0 | 18 | 509 | 1 |
| `content/review/w1.md` | 2 | 16 | 1112 | 0 |
| `content/review/w2.md` | 0 | 57 | 1280 | 0 |
| `content/review/w3.md` | 0 | 38 | 1541 | 0 |
| `content/review/w4.md` | 1 | 51 | 1790 | 0 |
| `content/review/w5.md` | 1 | 89 | 2084 | 0 |
| `docs/README.md` | 0 | 4 | 4 | 0 |
| `docs/api.md` | 0 | 2 | 131 | 1 |
| `docs/assets-register.md` | 0 | 16 | 331 | 0 |
| `docs/delivery/adr/0001-stack-react-capacitor-fastapi.md` | 1 | 1 | 178 | 0 |
| `docs/delivery/adr/0002-pixi-scene-with-dom-puzzle-layer.md` | 1 | 9 | 218 | 0 |
| `docs/delivery/adr/0003-content-as-validated-json.md` | 0 | 9 | 176 | 0 |
| `docs/delivery/adr/0004-offline-first-max-merge-sync.md` | 0 | 7 | 168 | 0 |
| `docs/delivery/adr/0005-guest-first-passwordless-auth.md` | 3 | 24 | 492 | 0 |
| `docs/delivery/adr/0006-hosting-vercel-render-postgres.md` | 1 | 2 | 171 | 0 |
| `docs/delivery/adr/0007-audio-and-on-device-tts.md` | 0 | 4 | 155 | 0 |
| `docs/delivery/adr/0008-first-party-opt-in-diagnostics.md` | 0 | 8 | 154 | 0 |
| `docs/delivery/adr/0009-art-pipeline-vector-plus-procedural.md` | 2 | 3 | 282 | 0 |
| `docs/delivery/architecture.md` | 11 | 113 | 1750 | 9 |
| `docs/delivery/brief.md` | 1 | 16 | 447 | 0 |
| `docs/delivery/deployment.md` | 2 | 31 | 1050 | 0 |
| `docs/delivery/docs-report.md` | 4 | 81 | 4617 | 0 |
| `docs/delivery/follow-ups.md` | 1 | 16 | 27 | 0 |
| `docs/delivery/plan.md` | 86 | 161 | 7110 | 1 |
| `docs/delivery/requirements.md` | 15 | 76 | 1738 | 0 |
| `docs/delivery/team-charter.md` | 0 | 2 | 231 | 0 |
| `docs/delivery/test-plan.md` | 5 | 33 | 433 | 1 |
| `docs/delivery/test-report.md` | 16 | 16 | 763 | 0 |
| `docs/developer-guide.md` | 0 | 7 | 239 | 4 |
| `docs/legal/README.md` | 0 | 3 | 53 | 0 |
| `docs/legal/age-notice.md` | 2 | 5 | 142 | 0 |
| `docs/legal/privacy-policy.md` | 7 | 48 | 1392 | 0 |
| `docs/legal/terms.md` | 1 | 24 | 700 | 0 |
| `docs/operations.md` | 0 | 5 | 112 | 2 |
| `docs/store/README.md` | 0 | 6 | 98 | 0 |
| `docs/store/age-rating.md` | 0 | 6 | 59 | 0 |
| `docs/store/claims-register.md` | 0 | 2 | 97 | 0 |
| `docs/store/listing.md` | 0 | 2 | 193 | 0 |
| `docs/store/privacy-labels.md` | 0 | 10 | 109 | 0 |
| `docs/store/screenshots.md` | 0 | 6 | 99 | 0 |
| `docs/store/sdk-audit.md` | 0 | 3 | 139 | 0 |
| `frontend/ios/App/CapApp-SPM/README.md` | 0 | 3 | 26 | 0 |

## Errors

- `compliance/REPORT.md:96` ste:sentence-length: 28 words (max 25 for a description): ""Given 0 mistakes and 0 hints, then 3 stars; 1 or 2 (mistakes + hints)…"
- `compliance/REPORT.md:97` ste:sentence-length: 29 words (max 25 for a description): ""Given a completed sentence, when the player taps the speak control, t…"
- `compliance/REPORT.md:98` ste:sentence-length: 28 words (max 25 for a description): "- [ ] Given 0 mistakes and 0 hints, then 3 stars; 1 or 2 (mistakes + h…"
- `compliance/REPORT.md:99` ste:sentence-length: 28 words (max 25 for a description): "- [ ] Given a completed sentence, when the player taps the speak contr…"
- `compliance/REPORT.md:110` ste:sentence-length: 28 words (max 25 for a description): "As a product team, I want anonymous daily counts and scrubbed error re…"
- `compliance/REPORT.md:113` ste:sentence-length: 29 words (max 25 for a description): "- In: FR-01 to FR-17, about 5 worlds and about 50 levels, A1 to B2, we…"
- `compliance/REPORT.md:180` ste:sentence-length: 27 words (max 25 for a description): "- Your choices: play without an account; use Download my data or Delet…"
- `compliance/REPORT.md:181` ste:sentence-length: 26 words (max 25 for a description): "[TODO(owner): legal name] ("we", "us") is responsible for your persona…"
- `compliance/REPORT.md:195` ste:sentence-length: 26 words (max 25 for a description): "Two signals: the Capacitor iOS template comment in AppDelegate.swift m…"
- `compliance/REPORT.md:196` ste:sentence-length: 26 words (max 25 for a description): "Two signals: the Capacitor iOS template comment in AppDelegate.swift m…"
- `compliance/REPORT.md:233` ste:sentence-length: 39 words (max 25 for a description): "DD-004 (high) Deletion does not reach processors and third-party servi…"
- `compliance/REPORT.md:234` ste:sentence-length: 33 words (max 25 for a description): "DD-009 (high) Android app without a web account-deletion URL — Google …"
- `compliance/REPORT.md:237` ste:sentence-length: 52 words (max 25 for a description): "DD-007 (medium) No privacy rights request intake or tracking (deadline…"
- `compliance/REPORT.md:239` ste:sentence-length: 33 words (max 25 for a description): "SDK-006 (medium) iOS project with third-party SDKs but no privacy mani…"
- `compliance/REPORT.md:241` ste:sentence-length: 32 words (max 25 for a description): "KB-012 (low) Sticky or fixed element may hide the focused element — Ad…"
- `compliance/REPORT.md:242` ste:sentence-length: 28 words (max 25 for a description): "TOS-007 (low) Terms acceptance not recorded with a version — Store the…"
- `compliance/REPORT.md:246` ste:sentence-length: 30 words (max 25 for a description): "[needs-owner-input] DD-004 Deletion does not reach processors and thir…"
- `compliance/REPORT.md:247` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:248` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:249` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:250` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:251` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:252` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:253` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:254` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:255` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:256` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:257` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:258` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:259` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:260` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:261` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:262` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:263` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:264` ste:sentence-length: 33 words (max 25 for a description): "[needs-owner-input] PP-004 Unresolved placeholder or TODO in the priva…"
- `compliance/REPORT.md:265` ste:sentence-length: 32 words (max 25 for a description): "[needs-owner-input] TOS-004 Unresolved placeholder or TODO in the term…"
- `compliance/REPORT.md:266` ste:sentence-length: 32 words (max 25 for a description): "[needs-owner-input] TOS-004 Unresolved placeholder or TODO in the term…"
- `compliance/REPORT.md:267` ste:sentence-length: 32 words (max 25 for a description): "[needs-owner-input] TOS-004 Unresolved placeholder or TODO in the term…"
- `compliance/REPORT.md:268` ste:sentence-length: 32 words (max 25 for a description): "[needs-owner-input] TOS-004 Unresolved placeholder or TODO in the term…"
- `compliance/REPORT.md:269` ste:sentence-length: 32 words (max 25 for a description): "[needs-owner-input] TOS-004 Unresolved placeholder or TODO in the term…"
- `compliance/REPORT.md:270` ste:sentence-length: 32 words (max 25 for a description): "[needs-owner-input] TOS-004 Unresolved placeholder or TODO in the term…"
- `compliance/REPORT.md:271` ste:sentence-length: 32 words (max 25 for a description): "[needs-owner-input] TOS-004 Unresolved placeholder or TODO in the term…"
- `compliance/REPORT.md:272` ste:sentence-length: 32 words (max 25 for a description): "[needs-owner-input] TOS-004 Unresolved placeholder or TODO in the term…"
- `compliance/REPORT.md:273` ste:sentence-length: 32 words (max 25 for a description): "[needs-owner-input] TOS-004 Unresolved placeholder or TODO in the term…"
- `compliance/REPORT.md:274` ste:sentence-length: 32 words (max 25 for a description): "[needs-owner-input] TOS-004 Unresolved placeholder or TODO in the term…"
- `compliance/REPORT.md:275` ste:sentence-length: 27 words (max 25 for a description): "[needs-owner-input] DD-007 No privacy rights request intake or trackin…"
- `compliance/REPORT.md:280` ste:sentence-length: 31 words (max 25 for a description): "[needs-legal-review] TOS-007 Terms acceptance not recorded with a vers…"
- `content/review/w1.md:88` ste:sentence-length: 26 words (max 25 for a description): "Fact check: verified on 2026-11-20   quote: "The oldest known archaeol…"
- `content/review/w1.md:160` ste:sentence-length: 26 words (max 25 for a description): "Fact check: verified on 2026-11-20   quote: "In China, the kite has be…"
- `content/review/w4.md:42` ste:sentence-length: 26 words (max 25 for a description): "Here you look at the ropes to see if they are safe. touch: Touching th…"
- `content/review/w5.md:435` ste:sentence-length: 27 words (max 25 for a description): "orders: "Thirty years ago" is the past, so the present "orders" does n…"
- `docs/delivery/adr/0001-stack-react-capacitor-fastapi.md:7` ste:sentence-length: 31 words (max 25 for a description): "The game must run on the web, iOS and Android with the same content an…"
- `docs/delivery/adr/0002-pixi-scene-with-dom-puzzle-layer.md:7` ste:sentence-length: 26 words (max 25 for a description): "The user wants a "stunning, state of the art" 2.5D world: parallax, an…"
- `docs/delivery/adr/0005-guest-first-passwordless-auth.md:7` ste:sentence-length: 39 words (max 25 for a description): "App Store Review Guideline 4.8 requires an app that offers a third-par…"
- `docs/delivery/adr/0005-guest-first-passwordless-auth.md:37` ste:sentence-length: 35 words (max 25 for a description): "When a player with an Apple identity deletes the account, the app asks…"
- `docs/delivery/adr/0005-guest-first-passwordless-auth.md:38` ste:sentence-length: 42 words (max 25 for a description): "It exchanges the fresh code at CODE (client secret: a 5-minute ES256 J…"
- `docs/delivery/adr/0006-hosting-vercel-render-postgres.md:14` ste:sentence-length: 30 words (max 25 for a description): "Local development uses Postgres in Docker; fast unit tests use SQLite …"
- `docs/delivery/adr/0009-art-pipeline-vector-plus-procedural.md:11` ste:sentence-length: 36 words (max 25 for a description): "Scenery and bridges: layered vector illustrations (SVG) made by the UI…"
- `docs/delivery/adr/0009-art-pipeline-vector-plus-procedural.md:17` ste:sentence-length: 30 words (max 25 for a description): "If the user chooses to commission an illustrator or a composer, their …"
- `docs/delivery/architecture.md:9` ste:sentence-length: 30 words (max 25 for a description): "A small FastAPI backend with Postgres keeps only optional sign-in iden…"
- `docs/delivery/architecture.md:83` ste:sentence-length: 27 words (max 25 for a description): "Text is always real DOM text: it is sharp at every text size, it is re…"
- `docs/delivery/architecture.md:138` ste:sentence-length: 28 words (max 25 for a description): "Every distractor of a crossing blank must differ from the answer in at…"
- `docs/delivery/architecture.md:350` ste:sentence-length: 29 words (max 25 for a description): "Character: a layered vector character (head, torso, arms, legs, scarf,…"
- `docs/delivery/architecture.md:351` ste:sentence-length: 31 words (max 25 for a description): "Crossing moment: on level complete the camera pulls back to show all b…"
- `docs/delivery/architecture.md:375` ste:sentence-length: 28 words (max 25 for a description): "Reference devices (to confirm by the test engineer): iPhone 12 (iOS 17…"
- `docs/delivery/architecture.md:408` ste:sentence-length: 33 words (max 25 for a description): "Secret names (values never in Git): CODE, CODE, CODE, CODE, CODE, CODE…"
- `docs/delivery/architecture.md:410` ste:sentence-length: 34 words (max 25 for a description): "Rollback: Vercel instant rollback; Render "rollback to previous deploy…"
- `docs/delivery/architecture.md:441` ste:sentence-length: 28 words (max 25 for a description): "New patterns with no skill: the PixiJS scene, the crossword core, the …"
- `docs/delivery/architecture.md:496` ste:sentence-length: 31 words (max 25 for a description): "Running budget and domain: is a small monthly cost acceptable (managed…"
- `docs/delivery/architecture.md:498` ste:sentence-length: 28 words (max 25 for a description): "Who owns the Apple Developer and Google Play accounts, and which perso…"
- `docs/delivery/brief.md:58` ste:sentence-length: 144 words (max 25 for a description): "create an amazing game stunning and beautiful for learning english thr…"
- `docs/delivery/deployment.md:53` ste:sentence-length: 27 words (max 25 for a description): "Before real players sign in, move to a paid Render database, or to Neo…"
- `docs/delivery/deployment.md:195` ste:sentence-length: 35 words (max 25 for a description): "It explains the in-app steps (Settings, Privacy and your data, Delete …"
- `docs/delivery/docs-report.md:162` ste:sentence-length: 26 words (max 25 for a description): "CODE ste:sentence-length: 30 words (max 25 for a description): "As a l…"
- `docs/delivery/docs-report.md:165` ste:sentence-length: 26 words (max 25 for a description): "CODE ste:sentence-length: 30 words (max 25 for a description): "As a l…"
- `docs/delivery/docs-report.md:171` ste:sentence-length: 26 words (max 25 for a description): "CODE ste:sentence-length: 30 words (max 25 for a description): "As a l…"
- `docs/delivery/docs-report.md:206` ste:sentence-length: 26 words (max 25 for a description): "CODE ste:sentence-length: 29 words (max 25 for a description): "As a p…"
- `docs/delivery/follow-ups.md:18` ste:sentence-length: 26 words (max 25 for a description): "Facts: each fact is checked against a source that allows fetching (Bri…"
- `docs/delivery/plan.md:91` ste:sentence-length: 34 words (max 25 for a description): "As a developer on the team, I want a FastAPI and React (Vite) monorepo…"
- `docs/delivery/plan.md:124` ste:sentence-length: 27 words (max 25 for a description): "As a test engineer, I want a test plan, backend fakes with no network,…"
- `docs/delivery/plan.md:134` ste:sentence-length: 30 words (max 25 for a description): "Given the test plan, when it is read, then it maps every FR and NFR to…"
- `docs/delivery/plan.md:142` ste:sentence-length: 30 words (max 25 for a description): "As a player, I want correct crossing, choice, hint, star and unlock ru…"
- `docs/delivery/plan.md:155` ste:sentence-length: 34 words (max 25 for a description): "Given a hint, when it is used, then the first hint removes one wrong o…"
- `docs/delivery/plan.md:156` ste:sentence-length: 28 words (max 25 for a description): "Given 0 mistakes and 0 hints, then 3 stars; 1 or 2 (mistakes + hints),…"
- `docs/delivery/plan.md:157` ste:sentence-length: 29 words (max 25 for a description): "Given completed levels, when unlocks are computed, then only the next …"
- `docs/delivery/plan.md:172` ste:sentence-length: 29 words (max 25 for a description): "Given a level with two blanks that put different letters in one cell, …"
- `docs/delivery/plan.md:173` ste:sentence-length: 32 words (max 25 for a description): "Given a blank with 2 or 5 options, a duplicate option, an answer missi…"
- `docs/delivery/plan.md:177` ste:sentence-length: 28 words (max 25 for a description): "Given the 5 worlds, when world averages of blanks, grid area, sentence…"
- `docs/delivery/plan.md:183` ste:sentence-length: 31 words (max 25 for a description): "As a content editor, I want a tool that places crossing words and a re…"
- `docs/delivery/plan.md:193` ste:sentence-length: 30 words (max 25 for a description): "Given a draft level with sentences, answers and distractors but no coo…"
- `docs/delivery/plan.md:194` ste:sentence-length: 27 words (max 25 for a description): "Given a world folder, when CODE runs, then CODE lists every level, sen…"
- `docs/delivery/plan.md:214` ste:sentence-length: 29 words (max 25 for a description): "As a content editor, I want a world bible and a writing guide, so that…"
- `docs/delivery/plan.md:224` ste:sentence-length: 27 words (max 25 for a description): "Given the bible, when it is read, then it names 5 fictional worlds (re…"
- `docs/delivery/plan.md:225` ste:sentence-length: 34 words (max 25 for a description): "Given the writing guide, when it is read, then it gives the CEFR band,…"
- `docs/delivery/plan.md:233` ste:sentence-length: 28 words (max 25 for a description): "As a learner, I want ten crossword levels in world 1 at A1, so that I …"
- `docs/delivery/plan.md:244` ste:sentence-length: 75 words (max 25 for a description): "Given world 1, when the levels are reviewed, then every level has a CE…"
- `docs/delivery/plan.md:247` ste:sentence-length: 28 words (max 25 for a description): "Given the review pack CODE, when the Organiser sends it to the user, t…"
- `docs/delivery/plan.md:251` ste:sentence-length: 30 words (max 25 for a description): "As a learner, I want ten crossword levels in world 2 at A1 to A2, so t…"
- `docs/delivery/plan.md:262` ste:sentence-length: 77 words (max 25 for a description): "Given world 2, when the levels are reviewed, then every level has a CE…"
- `docs/delivery/plan.md:265` ste:sentence-length: 28 words (max 25 for a description): "Given the review pack CODE, when the Organiser sends it to the user, t…"
- `docs/delivery/plan.md:269` ste:sentence-length: 30 words (max 25 for a description): "As a learner, I want ten crossword levels in world 3 at A2 to B1, so t…"
- `docs/delivery/plan.md:280` ste:sentence-length: 77 words (max 25 for a description): "Given world 3, when the levels are reviewed, then every level has a CE…"
- `docs/delivery/plan.md:283` ste:sentence-length: 28 words (max 25 for a description): "Given the review pack CODE, when the Organiser sends it to the user, t…"
- `docs/delivery/plan.md:287` ste:sentence-length: 28 words (max 25 for a description): "As a learner, I want ten crossword levels in world 4 at B1, so that I …"
- `docs/delivery/plan.md:298` ste:sentence-length: 75 words (max 25 for a description): "Given world 4, when the levels are reviewed, then every level has a CE…"
- `docs/delivery/plan.md:301` ste:sentence-length: 28 words (max 25 for a description): "Given the review pack CODE, when the Organiser sends it to the user, t…"
- `docs/delivery/plan.md:305` ste:sentence-length: 30 words (max 25 for a description): "As a learner, I want ten crossword levels in world 5 at B1 to B2, so t…"
- `docs/delivery/plan.md:316` ste:sentence-length: 77 words (max 25 for a description): "Given world 5, when the levels are reviewed, then every level has a CE…"
- `docs/delivery/plan.md:319` ste:sentence-length: 28 words (max 25 for a description): "Given the review pack CODE, when the Organiser sends it to the user, t…"
- `docs/delivery/plan.md:336` ste:sentence-length: 30 words (max 25 for a description): "Given every text and control token pair, when contrast is checked, the…"
- `docs/delivery/plan.md:337` ste:sentence-length: 35 words (max 25 for a description): "Given the UI kit (Button, IconButton, Toggle, Slider, Dialog, Sheet, S…"
- `docs/delivery/plan.md:354` ste:sentence-length: 36 words (max 25 for a description): "Given 5 to 7 parallax layers, when the camera pans, then layers move a…"
- `docs/delivery/plan.md:372` ste:sentence-length: 30 words (max 25 for a description): "Given a world, when it loads, then the water has displacement ripples …"
- `docs/delivery/plan.md:373` ste:sentence-length: 26 words (max 25 for a description): "Given a weather preset (petals, rain, dust, snow, fireflies, fog), whe…"
- `docs/delivery/plan.md:388` ste:sentence-length: 27 words (max 25 for a description): "Given the character, when it is idle, walks, cheers, stumbles or runs …"
- `docs/delivery/plan.md:404` ste:sentence-length: 31 words (max 25 for a description): "Given a bridge type from the bible (at least: stone arch, wooden zigza…"
- `docs/delivery/plan.md:405` ste:sentence-length: 31 words (max 25 for a description): "Given a sentence, when the bridge shows, then the engine emits anchor …"
- `docs/delivery/plan.md:420` ste:sentence-length: 35 words (max 25 for a description): "Given worlds 1 and 2, when they load, then each has sky, far, mid, wat…"
- `docs/delivery/plan.md:436` ste:sentence-length: 27 words (max 25 for a description): "Given worlds 3, 4 and 5, when they load, then each has the full layer …"
- `docs/delivery/plan.md:442` ste:sentence-length: 29 words (max 25 for a description): "As a player, I want clear sentence planks, blanks, word choices, a cro…"
- `docs/delivery/plan.md:452` ste:sentence-length: 39 words (max 25 for a description): "Given a sentence with blanks, when it renders, then each blank is a bu…"
- `docs/delivery/plan.md:453` ste:sentence-length: 29 words (max 25 for a description): "Given the choice tray, when it shows 3 or 4 words, then it is a radio …"
- `docs/delivery/plan.md:455` ste:sentence-length: 27 words (max 25 for a description): "Given feedback for right and wrong answers, when it shows, then it has…"
- `docs/delivery/plan.md:456` ste:sentence-length: 29 words (max 25 for a description): "Given the result screen, when a level completes, then it shows stars (…"
- `docs/delivery/plan.md:472` ste:sentence-length: 30 words (max 25 for a description): "Given the effects list (select, correct, wrong, hint, walk step, cross…"
- `docs/delivery/plan.md:479` ste:sentence-length: 28 words (max 25 for a description): "As a player, I want an app that opens fast, remembers my settings and …"
- `docs/delivery/plan.md:490` ste:sentence-length: 26 words (max 25 for a description): "Given settings for text size, reduced motion, quality, music, effects,…"
- `docs/delivery/plan.md:507` ste:sentence-length: 26 words (max 25 for a description): "Given a level, when it loads, then the bridge scene shows, sentences s…"
- `docs/delivery/plan.md:508` ste:sentence-length: 27 words (max 25 for a description): "Given a correct choice, then the blank fills, shared letters appear in…"
- `docs/delivery/plan.md:509` ste:sentence-length: 26 words (max 25 for a description): "Given a wrong choice, then the character does not advance, gentle feed…"
- `docs/delivery/plan.md:517` ste:sentence-length: 27 words (max 25 for a description): "As a player, I want a map of worlds and levels with my stars and locks…"
- `docs/delivery/plan.md:527` ste:sentence-length: 26 words (max 25 for a description): "Given progress, when the map opens, then 5 worlds and their levels sho…"
- `docs/delivery/plan.md:529` ste:sentence-length: 27 words (max 25 for a description): "Given the last level of a world is complete, when the map opens, then …"
- `docs/delivery/plan.md:533` ste:sentence-length: 28 words (max 25 for a description): "As a first-time player, I want short guided steps in level 1, so that …"
- `docs/delivery/plan.md:543` ste:sentence-length: 29 words (max 25 for a description): "Given a first-time player, when level 1 starts, then guided steps show…"
- `docs/delivery/plan.md:561` ste:sentence-length: 35 words (max 25 for a description): "Given a completed sentence, when the player taps the speak control, th…"
- `docs/delivery/plan.md:577` ste:sentence-length: 35 words (max 25 for a description): "Given the web app was loaded once, when the device is offline, then th…"
- `docs/delivery/plan.md:585` ste:sentence-length: 28 words (max 25 for a description): "As a signed-in player, I want my progress saved on the server and merg…"
- `docs/delivery/plan.md:596` ste:sentence-length: 31 words (max 25 for a description): "Given CODE with stars for a level, when the server has a higher value,…"
- `docs/delivery/plan.md:597` ste:sentence-length: 28 words (max 25 for a description): "Given a request with a user ID in the body, when it is processed, then…"
- `docs/delivery/plan.md:614` ste:sentence-length: 35 words (max 25 for a description): "Given a successful sign-in, then the identity is stored only as an HMA…"
- `docs/delivery/plan.md:620` ste:sentence-length: 29 words (max 25 for a description): "As a player without Google, I want to sign in with a code sent to my e…"
- `docs/delivery/plan.md:630` ste:sentence-length: 26 words (max 25 for a description): "Given CODE, when it is called for any address, then it returns 202, an…"
- `docs/delivery/plan.md:631` ste:sentence-length: 26 words (max 25 for a description): "Given the code, when it is stored, then only a hash is stored, it expi…"
- `docs/delivery/plan.md:637` ste:sentence-length: 29 words (max 25 for a description): "As a iPhone player, I want to sign in with Apple and hide my email, so…"
- `docs/delivery/plan.md:647` ste:sentence-length: 27 words (max 25 for a description): "Given the Apple flow with CODE, when the callback arrives, then the st…"
- `docs/delivery/plan.md:648` ste:sentence-length: 26 words (max 25 for a description): "Given a successful sign-in, then the identity is stored only as an HMA…"
- `docs/delivery/plan.md:669` ste:sentence-length: 29 words (max 25 for a description): "As a product team, I want anonymous daily counts and scrubbed error re…"
- `docs/delivery/plan.md:700` ste:sentence-length: 32 words (max 25 for a description): "Given the sign-in routes (CODE, CODE, and later Apple), when one IP ca…"
- `docs/delivery/plan.md:705` ste:sentence-length: 28 words (max 25 for a description): "As a player, I want to sign in when I want, keep my guest progress, an…"
- `docs/delivery/plan.md:715` ste:sentence-length: 27 words (max 25 for a description): "Given a guest with progress, when they sign in with Google, Apple or a…"
- `docs/delivery/plan.md:718` ste:sentence-length: 26 words (max 25 for a description): "Given the token expires, when an API call returns 401, then the player…"
- `docs/delivery/plan.md:723` ste:sentence-length: 27 words (max 25 for a description): "As a player, I want to choose diagnostics, read the legal pages, and e…"
- `docs/delivery/plan.md:733` ste:sentence-length: 29 words (max 25 for a description): "Given diagnostics are off by default, when the player opens privacy se…"
- `docs/delivery/plan.md:735` ste:sentence-length: 37 words (max 25 for a description): "Given a signed-in player, when they choose Export, then they get a JSO…"
- `docs/delivery/plan.md:750` ste:sentence-length: 32 words (max 25 for a description): "Given the privacy policy, when it is compared with the code, then ever…"
- `docs/delivery/plan.md:752` ste:sentence-length: 29 words (max 25 for a description): "Given controller identity and contact facts, when they are missing, th…"
- `docs/delivery/plan.md:817` ste:sentence-length: 32 words (max 25 for a description): "Given a tag CODE, when the workflow runs, then it builds a signed Andr…"
- `docs/delivery/plan.md:818` ste:sentence-length: 26 words (max 25 for a description): "Given CODE, then it holds the listing text, screenshots for the requir…"
- `docs/delivery/plan.md:844` ste:sentence-length: 28 words (max 25 for a description): "As a player with assistive technology, I want to play a full level wit…"
- `docs/delivery/plan.md:855` ste:sentence-length: 30 words (max 25 for a description): "Given journey 5, when a tester plays a full level with only the keyboa…"
- `docs/delivery/plan.md:871` ste:sentence-length: 30 words (max 25 for a description): "Given the web build on throttled fast 4G, when the first level loads, …"
- `docs/delivery/plan.md:872` ste:sentence-length: 33 words (max 25 for a description): "Given each reference device, when a level is played for 2 minutes, the…"
- `docs/delivery/plan.md:890` ste:sentence-length: 28 words (max 25 for a description): "Given critical and high findings, when the audit ends, then each one i…"
- `docs/delivery/requirements.md:10` ste:sentence-length: 31 words (max 25 for a description): "The outcome is a polished, free, ad-free game on web, iOS and Android …"
- `docs/delivery/requirements.md:24` ste:sentence-length: 22 words (max 20 for a procedure step): "Omar installs the mobile app, plays several levels, signs in with emai…"
- `docs/delivery/requirements.md:25` ste:sentence-length: 29 words (max 20 for a procedure step): "She selects a blank, picks a wrong word, sees gentle feedback with a s…"
- `docs/delivery/requirements.md:26` ste:sentence-length: 22 words (max 20 for a procedure step): "Omar finishes all the blanks in a level, sees the stars and the cultur…"
- `docs/delivery/requirements.md:37` ste:sentence-length: 31 words (max 25 for a description): "Given a level, when it loads, then every sentence appears with its bla…"
- `docs/delivery/requirements.md:46` ste:sentence-length: 28 words (max 25 for a description): "Given a blank that crosses another, when the suggestions show, then a …"
- `docs/delivery/requirements.md:77` ste:sentence-length: 28 words (max 25 for a description): "Given a completed level, when the result screen shows, then stars are …"
- `docs/delivery/requirements.md:84` ste:sentence-length: 28 words (max 25 for a description): "Given a level with hints left, when the player uses a hint, then one w…"
- `docs/delivery/requirements.md:92` ste:sentence-length: 38 words (max 25 for a description): "Given the level order, when levels are reviewed, then the grid size, t…"
- `docs/delivery/requirements.md:107` ste:sentence-length: 32 words (max 25 for a description): "Given a guest with progress, when they sign in (email or Google), then…"
- `docs/delivery/requirements.md:122` ste:sentence-length: 26 words (max 25 for a description): "Given a first-time player, when level 1 starts, then short guided step…"
- `docs/delivery/requirements.md:142` ste:sentence-length: 37 words (max 25 for a description): "Given a level file, when the validator runs, then it checks crossing c…"
- `docs/delivery/requirements.md:153` ste:sentence-length: 29 words (max 25 for a description): "Given the first release, when it is published, then it is available as…"
- `docs/delivery/requirements.md:173` ste:sentence-length: 34 words (max 25 for a description): "In: FR-01 to FR-17, about 5 worlds and about 50 levels, A1 to B2, web …"
- `docs/delivery/requirements.md:195` ste:sentence-length: 34 words (max 25 for a description): "A8 (confirmed at gate 1) "Know Cultures" means 5 world regions with fi…"
- `docs/delivery/test-plan.md:60` ste:sentence-length: 40 words (max 25 for a description): "Agreed with the UI and React developers: stable CODE attributes, and A…"
- `docs/delivery/test-plan.md:84` ste:sentence-length: 26 words (max 25 for a description): "Crossing consistency in the validator and game core; shared letter app…"
- `docs/delivery/test-plan.md:107` ste:sentence-length: 35 words (max 25 for a description): "JWT checks; user ID from token only; 401 and 403 paths; security heade…"
- `docs/delivery/test-plan.md:108` ste:sentence-length: 26 words (max 25 for a description): "Diagnostics off by default and sent only after consent; export returns…"
- `docs/delivery/test-plan.md:161` ste:sentence-length: 34 words (max 25 for a description): "For each story PR the test engineer runs the full suite on the PR bran…"
- `docs/delivery/test-report.md:31` ste:sentence-length: 30 words (max 25 for a description): "Tutorial shows and can be skipped, stars and cultural fact on the resu…"
- `docs/delivery/test-report.md:32` ste:sentence-length: 36 words (max 25 for a description): "A locked level opened by URL does not open, the page names the level t…"
- `docs/delivery/test-report.md:35` ste:sentence-length: 32 words (max 25 for a description): "Sign-in sheet with Not now, 13+ note and privacy link, the server prog…"
- `docs/delivery/test-report.md:37` ste:sentence-length: 30 words (max 25 for a description): "CODE opens without sign-in, sections, links; the return wish goes to C…"
- `docs/delivery/test-report.md:38` ste:sentence-length: 39 words (max 25 for a description): "CODE and CODE show the docs/legal text, no source notes, no raw markdo…"
- `docs/delivery/test-report.md:39` ste:sentence-length: 42 words (max 25 for a description): "After the right answer the app asks the engine to open the bridge, the…"
- `docs/delivery/test-report.md:39` ste:sentence-length: 30 words (max 25 for a description): "Control (w1-l01, a bridge that does not move): no open or close, and s…"
- `docs/delivery/test-report.md:56` ste:sentence-length: 26 words (max 25 for a description): "U (markdown reader, pages), B (28 checks: text from docs/legal, no sou…"
- `docs/delivery/test-report.md:60` ste:sentence-length: 31 words (max 20 for a procedure step): "It wraps CODE and CODE of the real bridge module and CODE, so it prove…"
- `docs/delivery/test-report.md:60` ste:sentence-length: 30 words (max 20 for a procedure step): "Finding closed by PR #122: the old 3.2 s beat was shorter than the lif…"
- `docs/delivery/test-report.md:60` ste:sentence-length: 23 words (max 20 for a procedure step): "The check is hard: with the old beat it failed (4 checks), with the fi…"
- `docs/delivery/test-report.md:60` ste:sentence-length: 22 words (max 20 for a procedure step): "The check also needs the scene ready before the answer: an answer that…"
- `docs/delivery/test-report.md:62` ste:sentence-length: 29 words (max 20 for a procedure step): "I did not run CODE, build iOS or Android, or test the Capacitor wrap, …"
- `docs/delivery/test-report.md:66` ste:sentence-length: 22 words (max 20 for a procedure step): "The CI job "Backend on Postgres" runs the migrations and CODE on Postg…"
- `docs/delivery/test-report.md:74` ste:sentence-length: 42 words (max 25 for a description): "S-50 return wish (checked on develop CODE): Not now on CODE clears the…"
- `docs/delivery/test-report.md:75` ste:sentence-length: 35 words (max 25 for a description): "After the fix, the CI browser log of PR #132 shows: leaves open at 125…"
- `docs/legal/age-notice.md:18` ste:sentence-length: 26 words (max 25 for a description): "The game is not directed to children, so a neutral age screen is not r…"
- `docs/legal/age-notice.md:20` ste:sentence-length: 29 words (max 25 for a description): "[TODO(owner): legal review - confirm that the notice is enough for the…"
- `docs/legal/privacy-policy.md:15` ste:sentence-length: 27 words (max 25 for a description): "Your choices: play without an account; use Download my data or Delete …"
- `docs/legal/privacy-policy.md:19` ste:sentence-length: 29 words (max 25 for a description): "[TODO(owner): legal name] ("we", "us") is responsible for your persona…"
- `docs/legal/privacy-policy.md:74` ste:sentence-length: 26 words (max 25 for a description): "Some browsers use voices from the browser maker's online service; then…"
- `docs/legal/privacy-policy.md:96` ste:sentence-length: 34 words (max 25 for a description): "We protect these transfers with [TODO(owner): transfer mechanism for e…"
- `docs/legal/privacy-policy.md:107` ste:sentence-length: 26 words (max 25 for a description): "Delete your account: the Delete my account button in the app settings …"
- `docs/legal/privacy-policy.md:107` ste:sentence-length: 37 words (max 25 for a description): "If you signed in with Apple, the app asks you to sign in with Apple on…"
- `docs/legal/privacy-policy.md:107` ste:sentence-length: 29 words (max 25 for a description): "If you skip this step, or Apple does not answer, we still delete the a…"
- `docs/legal/terms.md:51` ste:sentence-length: 28 words (max 25 for a description): "We can change or end the game; if we end the online service, we give a…"
