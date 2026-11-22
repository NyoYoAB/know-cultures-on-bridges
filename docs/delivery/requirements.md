# Requirements

<!-- Written by the Business Analyst from brief.md and the user's answers. Approved by the user before design starts. -->

Status: approved
Gate 1 approved 2026-11-20.

## Problem and outcome

People who learn English need practice that is fun, not a drill. Know Cultures on Bridges is a playful game. The player fills missing words in sentences laid out like a crossword. The sentences sit on realistic, fictional bridges in a rich 2.5D world. A right answer lets the character cross. The outcome is a polished, free, ad-free game on web, iOS and Android that teaches vocabulary and grammar from CEFR A1 to B2 through about 50 hand-written levels in 5 worlds.

## Personas

| Persona | Need | Success for them |
| :--- | :--- | :--- |
| Mia, 16, school learner (A2) | Practice English in a way that feels like a game, on a phone | Finishes a 5 to 10 minute session and wants to play again |
| Omar, 28, adult self-learner (B1) | Short daily practice with real challenge and light cultural context | Progresses through levels as the difficulty rises and sees his best words and stars |
| Lena, 40, returning learner using a screen reader or large text | Play with assistive settings | Completes a level with only keyboard or screen reader |
| Content editor (internal) | Write and check levels without errors | Every level passes the automated grid validation before release |

## User journeys

1. Mia opens the web app, plays as a guest, finishes the tutorial level, earns stars, and sees level 2 unlock.
2. Omar installs the mobile app, plays several levels, signs in with email or Google, and sees the same progress on his tablet.
3. Mia is on a bridge. She selects a blank, picks a wrong word, sees gentle feedback with a short explanation, retries, picks the right word, and her character walks across to the next blank.
4. Omar finishes all the blanks in a level, sees the stars and the cultural fact, and moves on to the next level. The first level of the next world unlocks after the last level of the current world.
5. Lena turns on large text, reduced motion and the screen reader. She plays a full level with only the keyboard (web) or the screen reader (mobile).
6. Omar goes offline on a train and keeps playing. His progress syncs when he is back online.
7. A content editor adds a level file. The validator rejects it for a broken crossing, and he fixes it.

## Functional requirements

### FR-01 Level and crossword layout

Each level shows several sentences with one or more blanks. Blanks from different sentences intersect and share letters or positions, as in a crossword.

- Given a level, when it loads, then every sentence appears with its blanks, and every level has at least one crossing (at least one pair of blanks intersects), in every world.
- Given two intersecting blanks, when the player fills one, then the shared letter or position appears in the other.
- Given a level definition, when it is validated, then every crossing is consistent (the shared letter matches in both correct answers).

### FR-02 Multiple-choice suggestions

Each blank offers 3 to 4 suggested words, and exactly one is correct for that blank.

- Given a selected blank, when the suggestions show, then 3 to 4 words appear and exactly one is correct.
- Given a blank that crosses another, when the suggestions show, then a wrong word is visibly inconsistent with the shared letter or position of any already filled crossing.
- Given a suggestion list, when it is built, then the order of options is not the same in every play.

### FR-03 Bridge scene and character

Sentences appear on fictional, realistic bridges in a rich 2.5D scene (parallax, animated water and weather). A player character walks the bridge.

- Given a level, when it loads, then the sentence is shown on a bridge in a scene of the current world.
- Given a correct answer, when it is confirmed, then the character walks to the next blank or the next bridge.
- Given a wrong answer, when it is confirmed, then the character does not advance.

### FR-04 Answer feedback

The game confirms each answer and teaches from mistakes. There is no timer.

- Given a correct answer, when it is confirmed, then the player sees and hears positive feedback.
- Given a wrong answer, when it is confirmed, then the player sees gentle feedback with a short explanation and can retry without losing the level.
- Given any feedback, when it appears, then it does not rely on colour alone.

### FR-05 Level completion and unlock

Filling every blank correctly completes the level and unlocks the next one. Progression is linear.

- Given all blanks filled correctly, when the last one is confirmed, then the level is marked complete and the next level unlocks.
- Given a locked level, when the player tries to open it, then it does not open and the player is told what to finish first.
- Given the last level of a world, when it is completed, then the first level of the next world unlocks.

### FR-06 Scoring

Each completed level gives 1 to 3 stars based on mistakes and hints used.

- Given a completed level, when the result screen shows, then stars are shown and follow a documented rule (for example: no mistakes and no hints gives 3 stars).
- Given a replay with a better result, when the level completes, then the best star count is kept.

### FR-07 Hints

Each level allows a limited number of hints.

- Given a level with hints left, when the player uses a hint, then one wrong option is removed or one letter is revealed, and the hint count drops.
- Given no hints left, when the player asks for a hint, then no hint is given and the player is told.
- Given a hint was used, when stars are scored, then the hint counts in the rule of FR-06.

### FR-08 Difficulty progression

Difficulty rises across levels and worlds.

- Given the level order, when levels are reviewed, then the grid size, the number of blanks, distractor similarity, sentence length and CEFR level of vocabulary and grammar do not decrease on average from one world to the next.
- Given the 5 worlds, when they are reviewed, then the content covers A1 to B2 and each level has a CEFR tag.

### FR-09 Cultural theme

Worlds and bridges are fictional but inspired by world regions. Sentences carry light cultural facts. (Assumption A8, to confirm at gate 1.)

- Given a completed level, when the result screen shows, then at least one short cultural fact tied to the world is shown.
- Given any cultural content, when it is reviewed, then it is accurate and respectful and has been checked by a human editor.

### FR-10 Guest play and optional sign-in

The player can play at once as a guest. Signing in is optional and syncs progress.

- Given a new player, when the app opens, then they can play without an account.
- Given a guest with progress, when they sign in (email or Google), then the guest progress is kept and merged with any account progress, with the higher level and star values kept.
- Given a signed-in player, when they open the app on another device, then progress is the same.
- Given a signed-in player, when they ask to delete their account, then their server data is deleted (see NFR-03).

### FR-11 Offline play

The game works offline after the first load.

- Given the app was loaded once, when the device is offline, then all levels in the shipped content can be played.
- Given progress made offline, when the device is online again, then progress syncs for signed-in players.

### FR-12 Tutorial and onboarding

The first levels teach how to play.

- Given a first-time player, when level 1 starts, then short guided steps show how to select a blank, choose a word, cross and use a hint.
- Given the player has seen the tutorial, when they return, then it is skipped or can be skipped.
- Given levels 1 to 3 of world 1, when they load, then every level has at least one crossing. Level 1 has one simple crossing; levels 2 and 3 build up gently to one or two crossings. Only these levels may have a blank that is not linked to the others (user decision, 2026-11-20).

### FR-13 Audio and pronunciation

The game has music, sound effects and pronunciation audio for completed sentences. All of it can be muted.

- Given the settings, when the player turns music, effects or voice off, then that audio stops and the choice is remembered.
- Given a completed sentence, when the player taps the sound control, then the sentence is spoken in English.
- Given audio is off, when the game gives feedback, then the feedback is still clear from visuals and text (see FR-04).

### FR-14 Settings

- Given the settings, when the player changes text size, reduced motion, audio and sign-in, then the change applies at once and is saved.

### FR-15 Hand-written content and validation tooling

All sentences, distractors, facts and levels are hand-written by people. The team builds tooling to check them.

- Given a level file, when the validator runs, then it checks crossing consistency, exactly one correct option per blank, 3 to 4 options, a CEFR tag, and required fields, and it fails the build on any error.
- Given a level file, when it is reviewed, then a human editor has approved the text before release.
- Given the shipped content, when the build runs, then no AI generated content is included at play time.

### FR-16 Progress and level select

- Given a player, when they open the level select, then they see the worlds, levels, stars and locked states.
- Given a player who quits mid-level, when they return, then they can resume or restart that level.

### FR-17 Platforms

- Given the first release, when it is published, then it is available as a web app and as iOS and Android store apps with the same content and progress.

## Non-functional requirements

| ID | Area | Requirement |
| :--- | :--- | :--- |
| NFR-01 | Performance | About 60 fps feel on mid-range phones; first load under about 5 s on 4G (web). Exact device list to be set by the Architect and QA. |
| NFR-02 | Security | OWASP top 10 and mobile top 10 covered. No secrets in the client. Sign-in via a standard provider flow. Server data is accessible only by its owner. |
| NFR-03 | Privacy | Minimum data: only optional sign-in identity and progress. Analytics are anonymous and opt-in with consent (GDPR-style). Account deletion removes server data. Age 13+ stated in terms and shown at sign-up. Privacy policy published. |
| NFR-04 | Accessibility | WCAG 2.2 AA: keyboard and screen-reader support, colour-blind-safe feedback, reduced-motion mode, adjustable text size, captions or text for any audio meaning. |
| NFR-05 | AI cost | No AI calls at play time. Running cost for AI is zero. (Pronunciation uses on-device text-to-speech, decided at gate 1, so it also costs nothing.) |
| NFR-06 | Availability | Core gameplay works offline. Online services (sign-in, sync) target a modest availability, to be set by the Architect; the game must never block play when they are down. |
| NFR-07 | Compatibility | Current and previous major versions of Chrome, Safari, Firefox, Edge; iOS and Android versions to be set by the Architect from market share. |
| NFR-08 | Quality | Automated tests in CI for logic and level validation; a CI/CD pipeline; crash and error reporting that follows NFR-03. |
| NFR-09 | Content quality | Every level has a CEFR tag, a human review, and a native-level English check. |
| NFR-10 | Localisation | UI in English only in release 1. Text must not be hard-coded, so languages can be added later. |
| NFR-11 | Store readiness | Store listings, icons, screenshots, privacy labels and age rating are ready for both stores. |

## Scope of the first release

- In: FR-01 to FR-17, about 5 worlds and about 50 levels, A1 to B2, web plus iOS and Android, 2.5D visuals, music, effects and pronunciation, guest play with optional sign-in, free with no ads.
- Out:
  - Live or AI generation of content during play (user chose hand-written).
  - Payments, subscriptions, ads (user chose free, no ads).
  - Multiplayer, leaderboards, social features (single player assumed).
  - Full 3D visuals.
  - UI languages other than English.
  - Children under 13.
  - Timers.
  - User-created levels.

## Assumptions

| Assumption | Owner to confirm |
| :--- | :--- |
| A1 UI is English only. | User |
| A2 Single player, linear unlock. | User |
| A3 Each blank has 3 to 4 options. Crossing blanks share letters. | User |
| A4 No timer. Wrong answers give gentle feedback with a short explanation and a retry. | User |
| A5 Stars 1 to 3 from mistakes and hints. | User |
| A6 Hints are limited per level (reveal one letter or remove one wrong option). | User |
| A7 Difficulty rises by grid size, number of blanks, distractor similarity, sentence length and CEFR level. | User |
| A8 (confirmed at gate 1) "Know Cultures" means 5 world regions with fictional bridges, inspired by for example East Asia, Europe, Africa, the Americas and Middle East / South Asia, with light, respectful cultural facts. | Done |
| A19 (confirmed at gate 1) The team writes all about 50 levels as fixed content files, checked by the validator. The user reviews them before launch. | Done |
| A9 Accessibility meets WCAG 2.2 AA with reduced-motion and text-size settings. | User |
| A10 Analytics are anonymous and opt-in, GDPR-style consent. | User |
| A11 About 60 fps on mid-range phones; first load under about 5 s on 4G. | Architect, QA |
| A12 Offline play after first load, with a fixed content bundle. | Architect |
| A13 No AI call at play time, so near-zero AI running cost. | User |
| A14 No budget or deadline is stated; both are open. | User |
| A15 Hosting and technology are the Architect's decision. | Architect |
| A16 Sign-in methods are email and Google; Apple sign-in may be needed for iOS store rules and the Architect must check. | Architect |
| A17 Sign-in conflicts keep the higher level and star values. | User |
| A18 (resolved at gate 1) Pronunciation uses on-device text-to-speech: zero cost and works offline. English only; the voice and accent depend on the device. | Done |

## Open questions

| Question | Owner | Needed by |
| :--- | :--- | :--- |
| Budget and deadline for the first release? | User | Gate 1 |
| RESOLVED at gate 1: authoring is by the team, reviewed by the user before launch (A19). | User | Done |
| RESOLVED at gate 1: cultural theme is 5 world regions (A8). | User | Done |
| RESOLVED at gate 1: pronunciation is on-device text-to-speech (A18). Note for the Architect: voice quality varies by device, so test it on the main devices. | Architect | Design |
| Who owns the Apple and Google developer accounts, and the store listing and legal pages (privacy policy, terms)? | User | Before release |
| Legal or compliance duties in the launch regions (for example GDPR, age rules)? | User | Before release |
| Name and source of art, music and sound assets (made in-house, bought, or commissioned)? | User | Design |
| Success measures (for example sessions per week, levels completed, store rating)? | User | Gate 1 |

## Answers from the user

Questions as asked, and the user's selected answers word for word.

- Q1 Platform (web only PWA / web plus native stores / mobile stores only): "Web + iOS/Android"
- Q2 Visuals (2.5D / full 3D / flat 2D): "Rich 2.5D (Recommended)"
- Q3 Audience and levels: "13+, A1 to B2 (Recommended)"
- Q4 Content (AI-drafted then reviewed / hand-written / live AI): "Hand-written"
- Q5 Accounts: "Guest + optional sign-in (Recommended)"
- Q6 Sound: "Music + SFX + pronunciation (Recommended)"
- Q7 Business: "Free, no ads (Recommended)"
- Q8 Size and production ready: "5 worlds, ~50 levels (Recommended)"
- Gate 1 (2026-11-20), authoring: "Team writes, you review (Recommended)"
- Gate 1, worlds: "5 world regions (Recommended)"
- Gate 1, voice: "Device text-to-speech (Recommended)"
- Defaults 1 to 11 were not contested and are kept as assumptions. Further defaults are listed above (A12 to A18).
