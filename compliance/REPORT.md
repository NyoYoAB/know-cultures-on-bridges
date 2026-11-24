# Production compliance report

Project: `C:\Users\Ninissa\projects\know-cultures-on-bridges\.worktrees\audit` · Scan: 2026-11-24T06:36:05.205Z · Report: 2026-11-24T06:36:57.339Z · Engine 1.1.0

> **This report is not legal advice and is not a certification.** It lists heuristic findings from static analysis and the recorded remediation status. Items marked "needs-legal-review" must be decided by a qualified lawyer. Absence of findings does not mean the product complies with any law or standard.

## 1. Summary

- Findings detected: **127** (open or pending: **114**; critical/high still open: **32**)
- Need human or legal review: **92** · marked needs-legal-review: **25** · needs-owner-input: **29**
- Previously recorded, no longer detected: **0** (verify that the fix is real, not a scanner blind spot)

| Severity | open | fixed | partially-fixed | accepted-risk | false-positive | needs-legal-review | needs-owner-input | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| critical | · | · | · | · | 5 | · | · | 5 |
| high | 1 | · | · | 1 | 7 | 2 | 29 | 40 |
| medium | 51 | · | · | · | · | 22 | · | 73 |
| low | 8 | · | · | · | · | 1 | · | 9 |
| info | · | · | · | · | · | · | · | 0 |

## 2. Scope and project profile

- Stacks: Android, Capacitor, FastAPI, PixiJS, React, iOS native
- Platforms: web, mobile, api, game, ui
- Data-flow signals: subscriptions, auth, email, sms, forms, ugcReviews, children, ai, location, uploads, marketingClaims
- Jurisdiction hints: locales [en], currencies [USD]. Target markets must be confirmed by the owner.

### Skill applicability and execution

| Phase | Skill | Area | Status | Reason |
|---|---|---|---|---|
| 1 | business-information | Business and legal | applies | the product has a user-facing surface |
| 1 | data-minimization | Privacy | applies | personal data is collected |
| 1 | third-party-sdk-audit | Privacy and security | applies | every product has dependencies |
| 1 | asset-licensing | Intellectual property | applies | every product ships code and usually fonts or media |
| 1 | claims-verification | Consumer protection | applies | marketing claims detected |
| 2 | cookie-consent | Privacy | not-detected | no trackers detected |
| 2 | form-consent | Privacy | applies | forms detected |
| 2 | unsubscribe-mechanism | Privacy and marketing | applies | email or SMS sending detected |
| 2 | data-deletion-privacy-rights | Privacy | applies | accounts detected |
| 2 | childrens-privacy-age-consent | Privacy and safety | applies | child-directed signals detected |
| 3 | dark-pattern-prevention | Consumer protection | applies | user interface detected |
| 3 | pricing-transparency | Consumer protection | applies | payments or subscriptions detected |
| 3 | review-authenticity | Consumer protection | applies | reviews, ratings, or testimonials detected |
| 4 | accessibility-alt-text | Accessibility | applies | user interface detected |
| 4 | color-contrast | Accessibility | applies | user interface detected |
| 4 | keyboard-navigation | Accessibility | applies | web or desktop UI detected |
| 5 | cookie-policy | Privacy documents | confirm | check for cookies and storage at runtime |
| 5 | privacy-policy | Privacy documents | applies | personal data processing detected |
| 5 | terms-of-service | Legal documents | applies | accounts, payments, user content, AI, or an API detected |
| 5 | refund-policy | Consumer protection documents | applies | payments detected |

| Skill | Ran | Critical | High | Medium | Low | Info | Note |
|---|---|---:|---:|---:|---:|---:|---|
| business-information | yes | 0 | 0 | 0 | 1 | 0 |  |
| data-minimization | yes | 5 | 4 | 2 | 0 | 0 |  |
| third-party-sdk-audit | yes | 0 | 0 | 1 | 1 | 0 |  |
| asset-licensing | yes | 0 | 0 | 0 | 2 | 0 |  |
| claims-verification | yes | 0 | 0 | 41 | 0 | 0 |  |
| cookie-consent | no | — | — | — | — | — | not detected (use --all to run) |
| form-consent | yes | 0 | 0 | 4 | 0 | 0 |  |
| unsubscribe-mechanism | yes | 0 | 1 | 0 | 0 | 0 |  |
| data-deletion-privacy-rights | yes | 0 | 2 | 1 | 0 | 0 |  |
| childrens-privacy-age-consent | yes | 0 | 1 | 0 | 0 | 0 |  |
| dark-pattern-prevention | yes | 0 | 0 | 1 | 0 | 0 |  |
| pricing-transparency | yes | 0 | 1 | 1 | 0 | 0 |  |
| review-authenticity | yes | 0 | 0 | 0 | 0 | 0 |  |
| accessibility-alt-text | yes | 0 | 0 | 0 | 2 | 0 |  |
| color-contrast | yes | 0 | 1 | 0 | 0 | 0 |  |
| keyboard-navigation | yes | 0 | 0 | 0 | 1 | 0 |  |
| cookie-policy | yes | 0 | 0 | 0 | 1 | 0 |  |
| privacy-policy | yes | 0 | 20 | 18 | 0 | 0 |  |
| terms-of-service | yes | 0 | 10 | 4 | 1 | 0 |  |
| refund-policy | yes | 0 | 0 | 0 | 0 | 0 |  |

## 3. Findings

Sorted by severity. Status values: open, fixed, partially-fixed, accepted-risk, false-positive, needs-legal-review, needs-owner-input.

### Phase 1: Facts and inventories

| ID | Severity | Rule | Location | Evidence | Status | Notes / fix evidence |
|---|---|---|---|---|---|---|
| DM-007:187c7bb1d5 | critical | DM-007 Raw payment card data handled by the application 👤 | `frontend/src/scene/engine/camera.js:6` | /** How far the camera can move, in design px. A layer with speed s moves s * SPAN across the full pan. */ | **false-positive** | Matches the word "pan" (camera pan). The app takes no payments and has no card fields. · owner: architect |
| DM-007:96831e19c7 | critical | DM-007 Raw payment card data handled by the application 👤 | `frontend/src/scene/engine/engine-logic.test.js:87` | it('snaps in reduced motion and stops a running pan when it turns on', () => { | **false-positive** | Matches the word "pan" (camera pan). The app takes no payments and has no card fields. · owner: architect |
| DM-007:dd13646fbb | critical | DM-007 Raw payment card data handled by the application 👤 | `frontend/src/scene/engine/engine.js:353` | * Frame anchors: pan the camera so the sentence and the listed anchor IDs are all inside the view. | **false-positive** | Matches the word "pan" (camera pan). The app takes no payments and has no card fields. · owner: architect |
| DM-007:2621eac485 | critical | DM-007 Raw payment card data handled by the application 👤 | `frontend/src/scene/playground/ScenePlayground.jsx:77` | <button onClick={run('Pan right', (e) => e.panTo(1))}>Pan right</button> | **false-positive** | Matches the word "pan" (camera pan). The app takes no payments and has no card fields. · owner: architect |
| DM-007:8ab26bf053 | critical | DM-007 Raw payment card data handled by the application 👤 | `frontend/src/scene/playground/ScenePlayground.jsx:78` | <button onClick={run('Pan left', (e) => e.panTo(0))}>Pan left</button> | **false-positive** | Matches the word "pan" (camera pan). The app takes no payments and has no card fields. · owner: architect |
| DM-001:92466a72e7 | high | DM-001 Special-category or sensitive personal data field 👤 | `frontend/src/features/level/LevelPlay.jsx:166` | Promise.race([done, new Promise((r) => setTimeout(r, lastOfWorld ? 7000 : lift ? 5000 : 1600))]).then(() => setResultEventId(event.id)) | **false-positive** | A code comment about the art rule ("no religious symbol") and a timer for the bridge lift. No sensitive personal data field. · owner: architect |
| DM-001:d9fafe48f2 | high | DM-001 Special-category or sensitive personal data field 👤 | `frontend/src/scene/bridges/draw-more.js:2` | // Shapes are abstract: no real landmark, flag or religious symbol (art rule in the world bible). | **false-positive** | A code comment about the art rule ("no religious symbol") and a timer for the bridge lift. No sensitive personal data field. · owner: architect |
| DM-002:693eb860af | high | DM-002 Personal data or secrets written to logs | `backend/app/routers/auth_apple.py:234` | logger.warning("Apple token revocation failed (%s); account deleted anyway", reason) | **false-positive** | Fixed log text and a short error reason only; no user ID, subject, code or token. Covered by test_failed_revocation_still_deletes_and_logs_no_personal_data and  |
| DM-002:3286fa1b22 | high | DM-002 Personal data or secrets written to logs | `backend/app/routers/me.py:100` | log.warning("Apple token not revoked: the player skipped the re-confirm step") | **false-positive** | Fixed log text and a short error reason only; no user ID, subject, code or token. Covered by test_failed_revocation_still_deletes_and_logs_no_personal_data and  |
| CL-003:4ec53eaa53 | medium | CL-003 Superlative or comparative claim 👤 | `content/bible/worlds.md:73` | 3. **Small and kind.** One or two short sentences at the level's CEFR. No ranking of cultures ("the best", "the most primitive"), no "all people in X do Y". | **open** |  |
| CL-003:75eccd1d4a | medium | CL-003 Superlative or comparative claim 👤 | `docs/delivery/adr/0007-audio-and-on-device-tts.md:13` | - Web and iOS: Web Speech API (`speechSynthesis`) with the best available `en-*` voice (prefer enhanced `en-GB` or `en-US` voices). | **open** |  |
| CL-003:adc01ef31d | medium | CL-003 Superlative or comparative claim 👤 | `docs/delivery/architecture.md:487` | \| On-device TTS voice quality varies \| Weak pronunciation on some devices \| Pick the best English voice available; show the sentence text always; test on ref | **open** |  |
| CL-003:5c956fcb42 | medium | CL-003 Superlative or comparative claim 👤 | `docs/delivery/plan.json:104` | "Given 0 mistakes and 0 hints, then 3 stars; 1 or 2 (mistakes + hints), then 2 stars; more, then 1 star; and a replay keeps the best stars.", | **open** |  |
| CL-003:394d5f3ae1 | medium | CL-003 Superlative or comparative claim 👤 | `docs/delivery/plan.json:853` | "Given a completed sentence, when the player taps the speak control, then the sentence is spoken with the best English voice on the device (Web Speech on web an | **open** |  |
| CL-003:3f7717145d | medium | CL-003 Superlative or comparative claim 👤 | `docs/delivery/plan.md:156` | - [ ] Given 0 mistakes and 0 hints, then 3 stars; 1 or 2 (mistakes + hints), then 2 stars; more, then 1 star; and a replay keeps the best stars. | **open** |  |
| CL-003:4b4a156267 | medium | CL-003 Superlative or comparative claim 👤 | `docs/delivery/plan.md:561` | - [ ] Given a completed sentence, when the player taps the speak control, then the sentence is spoken with the best English voice on the device (Web Speech on w | **open** |  |
| CL-003:7fa9bcdf1a | medium | CL-003 Superlative or comparative claim 👤 | `docs/delivery/requirements.md:78` | - Given a replay with a better result, when the level completes, then the best star count is kept. | **open** |  |
| CL-003:8f86e3629f | medium | CL-003 Superlative or comparative claim 👤 | `docs/legal/privacy-policy.md:40` | \| Game progress \| When the app syncs \| The best stars for each level, the date you first completed it, and whether you finished the tutorial. \| | **open** |  |
| CL-003:d946c7304f | medium | CL-003 Superlative or comparative claim 👤 | `docs/store/claims-register.md:23` | - "Fluent in X days", test scores, "proven", "best", "number one", or any result promise. | **open** |  |
| CL-012:727b487c83 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/adr/0008-first-party-opt-in-diagnostics.md:7` | Analytics must be anonymous and opt-in (NFR-03). Crash and error reporting is needed (NFR-08). Players are 13+. | **open** |  |
| CL-012:5748ecd102 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/architecture.md:386` | - Consent: diagnostics are off by default; the player opts in on a settings screen with "Allow" and "No thanks" equally visible (`cookie-consent`, `form-consent | **open** |  |
| CL-012:fe8362d218 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/architecture.md:387` | - Age: 13+ stated at first launch and in the terms (`childrens-privacy-age-consent`); no ads, no behavioural tracking, no social features. | **open** |  |
| CL-012:a61987800b | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/plan.json:1053` | "Given deletion, when the logs are checked, then a deletion record has no personal data." | **open** |  |
| CL-012:b6cc155b2d | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/plan.json:1077` | "iWant": "anonymous daily counts and scrubbed error reports from players who opt in", | **open** |  |
| CL-012:266d64df1c | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/plan.json:1226` | "Given the terms, then they state the 13+ age rule, free use with no ads, and the content licence.", | **open** |  |
| CL-012:3a52bf116e | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/plan.md:665` | - [ ] Given deletion, when the logs are checked, then a deletion record has no personal data. | **open** |  |
| CL-012:ee236de34b | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/plan.md:669` | **As a** product team, **I want** anonymous daily counts and scrubbed error reports from players who opt in, **so that** we find hard levels and bugs without tr | **open** |  |
| CL-012:d15c3d77ac | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/plan.md:751` | - [ ] Given the terms, then they state the 13+ age rule, free use with no ads, and the content licence. | **open** |  |
| CL-012:1504d4914e | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/requirements.md:161` | \| NFR-03 \| Privacy \| Minimum data: only optional sign-in identity and progress. Analytics are anonymous and opt-in with consent (GDPR-style). Account deletio | **open** |  |
| CL-012:633ce1c678 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/requirements.md:173` | - In: FR-01 to FR-17, about 5 worlds and about 50 levels, A1 to B2, web plus iOS and Android, 2.5D visuals, music, effects and pronunciation, guest play with op | **open** |  |
| CL-012:8b47e385c8 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/requirements.md:176` | - Payments, subscriptions, ads (user chose free, no ads). | **open** |  |
| CL-012:6dda950d52 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/requirements.md:198` | \| A10 Analytics are anonymous and opt-in, GDPR-style consent. \| User \| | **open** |  |
| CL-012:7737803351 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/requirements.md:231` | - Q7 Business: "Free, no ads (Recommended)" | **open** |  |
| CL-012:4075fce7d1 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/delivery/test-plan.md:108` | \| NFR-03 \| Diagnostics off by default and sent only after consent; export returns all user data; delete removes all rows; no email stored; no cookies except O | **open** |  |
| CL-012:019eab6554 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/legal/age-notice.md:18` | Guest play collects no personal data, has no ads, no chat, and no user-generated content. Sign-in is optional and keeps only a keyed hash of the identity and le | **open** |  |
| CL-012:11ab10dca2 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/legal/privacy-policy.md:12` | - **What we collect:** nothing, if you play as a guest. If you sign in: a keyed hash of your sign-in identity and your level stars. If you allow diagnostics: an | **open** |  |
| CL-012:f43f13d462 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/legal/privacy-policy.md:14` | - **Who we share it with:** only service providers that run the game for us (hosting, database, sign-in email). We do not sell your data. The game shows no ads  | **open** |  |
| CL-012:c45b0ad718 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/legal/privacy-policy.md:92` | We do not sell personal information, and we do not share it for cross-context behavioural advertising. | **open** |  |
| CL-012:0777c92ff5 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/legal/privacy-policy.md:102` | California and other US state residents have similar rights: to know, delete, and correct personal information, and not to be treated differently for using thes | **open** |  |
| CL-012:00ba01454d | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/legal/privacy-policy.md:140` | Know Cultures on Bridges is for players aged 13 and over. The sign-in screen and the terms say that the game is for players aged 13 and over. Guest play collect | **open** |  |
| CL-012:2b4e33c312 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/legal/terms.md:15` | ## 2. Free to play, no ads | **open** |  |
| CL-012:c572042e30 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/legal/terms.md:17` | The game is free. It has no ads, no in-app purchases, and no paid features. If this ever changes, we will tell you in the game and update these terms before the | **open** |  |
| CL-012:a1e3dac66f | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/store/age-rating.md:3` | The product is for ages 13 and up (NFR-03). The content has no violence, no gambling, no user-generated content, and no ads. Check each answer against the final | **open** |  |
| CL-012:a8372e6b2c | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/store/age-rating.md:26` | \| Google Play \| Target audience: 13 and over (not "for children"). Complete the IARC questionnaire with the table above. Declare no ads. \| | **open** |  |
| CL-012:4ac6932a41 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/store/claims-register.md:16` | \| C10 \| Free to play, with no ads \| No ad SDK in [sdk-audit.md](sdk-audit.md), no purchase code in the app \| at release \| | **open** |  |
| CL-012:9e62ca8407 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/store/claims-register.md:18` | \| C12 \| Sends no data unless you sign in or share anonymous diagnostics \| Data inventory and diagnostics API (S-29, S-34), [privacy-labels.md](privacy-labels | **open** |  |
| CL-012:b8d53c902c | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/store/claims-register.md:24` | - "Fully private" or "no tracking" without the exact condition in C12. | **open** |  |
| CL-012:2fd404c264 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/store/listing.md:28` | - Free to play, with no ads. | **open** |  |
| CL-012:9fd1bb00f1 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/store/listing.md:30` | Know Cultures on Bridges is for ages 13 and up. It sends no data about you unless you sign in or choose to share anonymous diagnostics. See the privacy policy f | **open** |  |
| CL-012:253526f655 | medium | CL-012 Privacy promise that the code must keep 👤 | `docs/store/README.md:19` | - No price, no purchase button, no ads, and no privacy claim beyond what the register proves. | **open** |  |
| DM-003:a4ff90f46d | medium | DM-003 Personal data in a URL or query string | `frontend/src/services/diagnostics/diagnostics.test.js:43` | for (let i = 0; i < 8; i++) await d.reportError(new Error('boom https://a.example/x?token=1')) | **open** |  |
| DM-003:19a46ecb65 | medium | DM-003 Personal data in a URL or query string | `frontend/src/services/diagnostics/sanitize.test.js:7` | expect(cleanText('GET https://api.example/x?email=a@b.co 500', 500)).toBe('GET https://api.example/x 500') | **open** |  |
| SDK-006:6663e213ef | medium | SDK-006 iOS project with third-party SDKs but no privacy manifest 👤 | (project) | iOS project found; no PrivacyInfo.xcprivacy | **open** |  |
| AL-005:00f2247796 | low | AL-005 Media assets without a credits file or asset register 👤 | (project) | 73 media files, e.g. frontend/android/app/src/main/res/drawable/splash.png, frontend/android/app/src/main/res/drawable-land-hdpi/splash.png, frontend/android/ap | **open** |  |
| AL-007:3942e1c6ec | low | AL-007 Third-party brand logo or store badge in assets 👤 | `frontend/resources/store/app-store-icon-1024.png` | app-store-icon-1024.png | **open** |  |
| BI-007:e4cfa99b9e | low | BI-007 Accessibility statement missing for a consumer product 👤 | (project) | no accessibility statement found | **open** |  |
| SDK-001:8ca24b3093 | low | SDK-001 Tracking or data-sharing SDK found: confirm purpose, consent, contract, and disclosure 👤 | `frontend/src/scene/character/character.js:165` | code frontend/src/scene/character/character.js:165 if (dead \|\| st.anim !== 'idle' \|\| isReduced() \|\| !tier().ambientDrift) { \| code frontend/src/scene/cha | **open** |  |

### Phase 2: Mechanisms

| ID | Severity | Rule | Location | Evidence | Status | Notes / fix evidence |
|---|---|---|---|---|---|---|
| CH-007:c1b44a99e7 | high | CH-007 Precise geolocation in a product with child signals 👤 | (project) | location: frontend/vercel.json:17 | **false-positive** | vercel.json sets Permissions-Policy geolocation=(), which turns geolocation off. The app reads no location. · owner: architect |
| DD-004:fab94be875 | high | DD-004 Deletion does not reach processors and third-party services 👤 | `backend/app/config.py:58` | deletion found; vendors in code (e.g. email_provider: str = "console" # console \| resend) without vendor deletion calls | **needs-owner-input** | We store no contact at the email provider; the only processor copy is the provider's send log (recipient address). Owner must confirm the provider (planned Rese |
| DD-009:eb2be6e083 | high | DD-009 Android app without a web account-deletion URL 👤 | (project) | Android app with accounts; no deletion web page or route found | **open** | Real: Google Play needs a public web page for account deletion. Plan: story S-50 adds /delete-account (public, explains the in-app steps, links to sign in and d |
| UN-002:753102dc20 | high | UN-002 List-Unsubscribe without one-click List-Unsubscribe-Post | `docs/delivery/skills-catalog.md:46` | \| `unsubscribe-mechanism` \| user \| Implement easy, immediate, and reliable opt-out for marketing email, newsletters, SMS, and push notifications — visible un | **false-positive** | Text in docs/delivery/skills-catalog.md (a skill description). The app sends only transactional sign-in code emails, no marketing email. · owner: architect |
| DD-007:6c86d647a6 | medium | DD-007 No privacy rights request intake or tracking (deadlines, verification, log) 👤 | (project) | no request model or table found | **open** |  |
| FC-009:270050b760 | medium | FC-009 Input without a programmatic label 👤 | `frontend/src/features/account/SignInSheet.jsx:96` | <input type="email" name="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => | **open** |  |
| FC-009:a09b46bd61 | medium | FC-009 Input without a programmatic label 👤 | `frontend/src/features/account/SignInSheet.jsx:122` | <input type="text" name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => | **open** |  |
| FC-009:4db46c5259 | medium | FC-009 Input without a programmatic label 👤 | `frontend/src/pages/SettingsPage.jsx:44` | <input type="checkbox" checked={settings[key]} onChange={(e) => | **open** |  |
| FC-009:d7eb8b28d4 | medium | FC-009 Input without a programmatic label 👤 | `frontend/src/scene/playground/ScenePlayground.jsx:89` | <input type="checkbox" checked={reduced} onChange={(ev) => | **open** |  |

### Phase 3: UX integrity

| ID | Severity | Rule | Location | Evidence | Status | Notes / fix evidence |
|---|---|---|---|---|---|---|
| PT-001:a5ecbe961e | high | PT-001 Free trial without renewal price and timing nearby (if it converts to paid automatically) 👤 | `docs/delivery/skills-catalog.md:42` | \| `stripe-subscription-billing` \| user \| Add a Stripe subscription to a FastAPI and React app, with a free trial that needs no card, Stripe Checkout, the Cus | **false-positive** | Text in docs/delivery/skills-catalog.md. The game is free: no trial, no subscription, no in-app purchase. · owner: architect |
| DP-003:58a0d029d4 | medium | DP-003 Countdown or deadline: verify that it is real and does not reset 👤 | `frontend/src/scene/engine/engine.js:170` | let draw = animators.size > 0 // an animator that ends in this frame still changed the picture | **open** |  |
| PT-007:171a8354a1 | medium | PT-007 Subscriptions found but no "cancel anytime"/how-to-cancel text near pricing 👤 | (project) | subscription signals at frontend/src/utils/api.js:7, frontend/src/utils/api.js:42 | **open** |  |

### Phase 4: Accessibility

| ID | Severity | Rule | Location | Evidence | Status | Notes / fix evidence |
|---|---|---|---|---|---|---|
| CC-002:b704c87f6d | high | CC-002 Inline style fails WCAG AA contrast | `frontend/src/scene/playground/ScenePlayground.jsx:100` | #fff on rgb(0 0 0 / 0.35) over #fbf6ec = 2.61:1, needs 4.5:1 | **accepted-risk** | ScenePlayground.jsx is a developer page that no route imports, so it does not ship. Accepted by architect; remove or exclude it in S-49 cleanup. · owner: archit |
| ALT-006:be0b55c0d4 | low | ALT-006 Inline SVG has no accessible name and is not hidden 👤 | `frontend/src/components/ui/Toggle.jsx:36` | <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"> {checked ? <path d="M5 12.5l5 5 9-10" | **open** |  |
| ALT-008:b634709943 | low | ALT-008 Audio element needs a transcript 👤 | `frontend/tools/audio/preview.html:34` | .map(([id, label]) => `<div class="row"><span>${label}</span><audio controls loop preload="none" src="${base}music-${id}.mp3"></audio></div>`) | **open** |  |
| KB-012:1d3da4c32e | low | KB-012 Sticky or fixed element may hide the focused element 👤 | `frontend/src/components/ui/ui.css:263` | position: fixed; | **open** |  |

### Phase 5: Documents

| ID | Severity | Rule | Location | Evidence | Status | Notes / fix evidence |
|---|---|---|---|---|---|---|
| PP-004:d3df2fff61 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:3` | **DRAFT - [LEGAL REVIEW REQUIRED]** · Last updated: 2026-11-23 | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:3cbf4f2e06 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:6` | ADR-0008 (diagnostics), backend/app (code), docs/store/privacy-labels.md. Every "TODO(owner)" marker blocks | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:3e9c7e369f | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:11` | - **Who we are:** [TODO(owner): legal name of the person or company that runs the game], [TODO(owner): postal address]. | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:b0c1b18f40 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:15` | - **Your choices:** play without an account; use **Download my data** or **Delete my account** in the app settings; turn diagnostics on or off in the privacy se | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:8e88616e5b | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:19` | [TODO(owner): legal name] ("we", "us") is responsible for your personal data when you use Know Cultures on Bridges on the web ([TODO(owner): web address]), on i | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:d01caf51f7 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:21` | Contact: [TODO(owner): privacy contact email], [TODO(owner): postal address]. | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:0eee1468c5 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:56` | - Our hosting providers (section 5) keep their own technical request logs to run and protect their service, for the period set by each provider. [TODO(owner): c | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:b30627068d | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:84` | \| [TODO(owner): email provider, planned Resend, Inc.] (email delivery) \| Sends the sign-in code email. Only used when email sign-in is turned on. \| [TODO(own | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:dc0597a9ef | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:86` | [TODO(owner): if the database moves from Render Postgres to another provider (for example Neon), name it here before the move.] | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:d77c7c5f96 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:96` | Some service providers in section 5 are companies in the USA. Data can therefore be processed outside the EEA and the UK. We protect these transfers with [TODO( | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:6b8b6ec0e2 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:100` | You can ask to access, correct, export, or delete your data, to restrict its use, and to object to processing based on legitimate interests. Where we use consen | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:8af7036a7d | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:108` | - **Anything else:** email [TODO(owner): privacy contact email]. We may ask you to sign in, to confirm that the account is yours. We answer within one month (GD | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:615dfe8292 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:116` | \| Account, identity hashes, progress \| Until you delete your account. [TODO(owner): decide if accounts with no sign-in for 24 months are deleted automatically | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:e72206e249 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:120` | \| Database backups \| Deleted data can stay in the hosting provider's backups until they expire. [TODO(owner): backup period of the chosen database plan] \| | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:a4e883cbd8 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:136` | All connections use HTTPS. We store sign-in identities only as keyed hashes. Sign-in tokens expire after 30 days. Our API limits repeated tries and keeps sign-i | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:b94b773d07 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:140` | Know Cultures on Bridges is for players aged 13 and over. The sign-in screen and the terms say that the game is for players aged 13 and over. Guest play collect | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:d411522842 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:142` | [TODO(owner): legal review - confirm the approach for countries where the age of digital consent is above 13 (up to 16 in some EU countries). Sign-in uses contr | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-004:4583ed50d5 | high | PP-004 Unresolved placeholder or TODO in the privacy policy | `docs/legal/privacy-policy.md:150` | [TODO(owner): legal name] · [TODO(owner): postal address] · [TODO(owner): privacy contact email] | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-005:0160e30ed8 | high | PP-005 Code processes data the privacy policy does not mention 👤 | `docs/legal/privacy-policy.md:1` | SMS / phone: code evidence frontend/ios/App/App/AppDelegate.swift:15 | **needs-legal-review** |  |
| PP-005:3207ceb740 | high | PP-005 Code processes data the privacy policy does not mention 👤 | `docs/legal/privacy-policy.md:1` | AI providers / automated processing: code evidence docs/delivery/state.json:13 | **needs-legal-review** |  |
| TOS-004:cd468c199a | high | TOS-004 Unresolved placeholder or TODO in the terms | `docs/legal/terms.md:3` | **DRAFT - [LEGAL REVIEW REQUIRED]** · Last updated: 2026-11-23 | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| TOS-004:35bc024a65 | high | TOS-004 Unresolved placeholder or TODO in the terms | `docs/legal/terms.md:5` | <!-- Every "TODO(owner)" marker blocks the release check (npm run legal:check). --> | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| TOS-004:be5be31376 | high | TOS-004 Unresolved placeholder or TODO in the terms | `docs/legal/terms.md:7` | These terms apply when you play Know Cultures on Bridges ("the game") on the web, on iOS, or on Android. The game is run by [TODO(owner): legal name] ("we", "us | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| TOS-004:cc4a816a58 | high | TOS-004 Unresolved placeholder or TODO in the terms | `docs/legal/terms.md:31` | The game teaches English with sentences, word lists, facts about cultures and bridges, pictures, music, and sounds. Each level names the source of its cultural  | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| TOS-004:30774ac775 | high | TOS-004 Unresolved placeholder or TODO in the terms | `docs/legal/terms.md:33` | **Licence to you:** [TODO(owner): choose the licence for the game content. Proposal: we give you a personal, non-exclusive, non-transferable licence to use the  | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| TOS-004:67820cfe13 | high | TOS-004 Unresolved placeholder or TODO in the terms | `docs/legal/terms.md:35` | Some pictures, sounds, music, and fonts come from other creators under their own licences (for example CC0 or the SIL Open Font License). [TODO(owner): decide w | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| TOS-004:23a203c2b0 | high | TOS-004 Unresolved placeholder or TODO in the terms | `docs/legal/terms.md:51` | We work to keep the game available, but we do not promise that it is always available or free of errors. Guest progress is stored only on your device; clearing  | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| TOS-004:fc854288a9 | high | TOS-004 Unresolved placeholder or TODO in the terms | `docs/legal/terms.md:55` | The game is free and provided "as is", to the extent the law permits. Nothing in these terms limits rights that you have under the consumer law of your country  | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| TOS-004:eb4961816d | high | TOS-004 Unresolved placeholder or TODO in the terms | `docs/legal/terms.md:63` | [TODO(owner): governing law and courts, for example the law of the country where the operator lives. Consumers keep the protection of the mandatory law of their | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| TOS-004:58626280d9 | high | TOS-004 Unresolved placeholder or TODO in the terms | `docs/legal/terms.md:71` | [TODO(owner): legal name] · [TODO(owner): postal address] · [TODO(owner): contact email] | **needs-owner-input** | Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t |
| PP-003:e193f6827c | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/legal/privacy-policy.md:1` | missing: how to exercise rights | **needs-legal-review** |  |
| PP-003:e3d55967ef | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/legal/privacy-policy.md:1` | missing: sensitive personal information (CPRA) | **needs-legal-review** |  |
| PP-003:bfadcfeb3d | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/legal/privacy-policy.md:1` | missing: non-discrimination (CCPA) | **needs-legal-review** |  |
| PP-003:5dc4e57e35 | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: controller identity and contact | **needs-legal-review** |  |
| PP-003:fe12881dfb | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: categories of personal data | **needs-legal-review** |  |
| PP-003:d40843ee2b | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: legal bases (GDPR) | **needs-legal-review** |  |
| PP-003:df3107d2c2 | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: international transfers | **needs-legal-review** |  |
| PP-003:7fb62a2a6f | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: retention periods | **needs-legal-review** |  |
| PP-003:b4477e6f7c | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: data subject rights | **needs-legal-review** |  |
| PP-003:9fe70fc6fa | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: how to exercise rights | **needs-legal-review** |  |
| PP-003:c2f4865a4b | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: right to complain to an authority | **needs-legal-review** |  |
| PP-003:f3f87d9339 | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: children | **needs-legal-review** |  |
| PP-003:eb2ae34e6e | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: changes to the policy | **needs-legal-review** |  |
| PP-003:aa3cbb0ccb | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: effective / last updated date | **needs-legal-review** |  |
| PP-003:05bc4086d5 | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: sensitive personal information (CPRA) | **needs-legal-review** |  |
| PP-003:4d0a97e0c6 | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: "Do Not Sell or Share" / opt-out method (CCPA) | **needs-legal-review** |  |
| PP-003:f52a123bbf | medium | PP-003 Privacy policy appears to miss a required topic 👤 | `docs/store/privacy-labels.md:1` | missing: non-discrimination (CCPA) | **needs-legal-review** |  |
| PP-006:5a684a402e | medium | PP-006 Privacy policy last-updated date is older than 12 months or missing 👤 | `docs/store/privacy-labels.md:1` | no last-updated date found | **needs-legal-review** |  |
| TOS-003:1984e85531 | medium | TOS-003 Terms appear to miss a standard topic 👤 | `docs/legal/terms.md:1` | missing: who the operator is (legal entity, contact) | **needs-legal-review** |  |
| TOS-003:d9dcda67f8 | medium | TOS-003 Terms appear to miss a standard topic 👤 | `docs/legal/terms.md:1` | missing: limitation of liability | **needs-legal-review** |  |
| TOS-003:6904f11526 | medium | TOS-003 Terms appear to miss a standard topic 👤 | `docs/legal/terms.md:1` | product has subscriptions; missing: subscription renewal and cancellation | **needs-legal-review** |  |
| TOS-003:ed0a778645 | medium | TOS-003 Terms appear to miss a standard topic 👤 | `docs/legal/terms.md:1` | product has ai; missing: AI features and outputs | **needs-legal-review** |  |
| CP-006:618708b401 | low | CP-006 Cookie set without Secure / HttpOnly / SameSite attributes | `backend/app/routers/auth_apple.py:86` | response.set_cookie( | **open** |  |
| TOS-007:670dccf0b7 | low | TOS-007 Terms acceptance not recorded with a version 👤 | (project) | accounts exist; no stored terms acceptance found | **needs-legal-review** |  |

👤 = heuristic finding that needs human confirmation.

## 4. Recommended fixes for open items

- **DD-004** (high) Deletion does not reach processors and third-party services — On deletion, also delete or request deletion at each processor holding the user's data (payment customer, email/CRM contact, analytics user, support tickets, file storage, search index, AI vendor logs). Use templates/deletion-orchestrator.mjs to register one step per system. _Refs: GDPR Art. 17(1), 19, 28(3)(g); CCPA/CPRA Cal. Civ. Code 1798.100–1798.130; CCPA Regulations 11 CCR 7020–7028 1798.105(c) (notify service providers and contractors)_
- **DD-009** (high) Android app without a web account-deletion URL — Google Play requires a web link where users can request account and data deletion without reinstalling the app, declared in the Data safety form. Publish a page (for example /delete-account) that explains the steps and data retained. _Refs: Google Play User Data policy: account deletion (web resource requirement)_
- **PP-004** (high) Unresolved placeholder or TODO in the privacy policy — Replace with confirmed facts or remove the sentence before publishing. _Refs: GDPR Art. 12(1) (clear and plain language)_
- **PP-005** (high) Code processes data the privacy policy does not mention — Describe the processing (purpose, data, recipients, legal basis) in the policy, or stop the processing. Check the vendor inventory for names. _Refs: GDPR Art. 5(1)(a); GDPR Art. 13(1)(c),(e); FTC Act Section 5 (privacy promises must be true)_
- **TOS-004** (high) Unresolved placeholder or TODO in the terms — Replace with confirmed facts or remove the sentence before publishing. _Refs: EU E-Commerce Directive Art. 10_
- **CL-003** (medium) Superlative or comparative claim — Keep objective proof (independent benchmark, market data with date and source, price comparison method) or rephrase as opinion that is clearly puffery. Comparative claims must be verifiable. _Refs: FTC Act Section 5 and FTC Policy Statement Regarding Advertising Substantiation (1984); EU Unfair Commercial Practices Directive 2005/29/EC Art. 6–7, 12; EU Comparative Advertising Directive 2006/114/EC Art. 4_
- **CL-012** (medium) Privacy promise that the code must keep — Check the promise against the code and SDK inventory (third-party-sdk-audit, data-minimization). A privacy promise that the product breaks is a deceptive claim; align the product or the wording. _Refs: FTC Act Section 5 and FTC Policy Statement Regarding Advertising Substantiation (1984) (privacy promise enforcement); CCPA "sell"/"share" definitions, Cal. Civ. Code 1798.140_
- **DP-003** (medium) Countdown or deadline: verify that it is real and does not reset — Tie the deadline to a real end date stored server-side. It must not restart on reload or per visitor, and the offer must actually end. _Refs: FTC staff report "Bringing Dark Patterns to Light" (Sept 2022); EU Unfair Commercial Practices Directive 2005/29/EC Annex I no. 7_
- **DD-007** (medium) No privacy rights request intake or tracking (deadlines, verification, log) — Track every rights request (type, received, identity verified, due date, extended, completed, outcome) to meet GDPR (one month, +2 months) and CCPA (acknowledge in 10 business days, answer in 45 days, +45) deadlines; keep CCPA request records for 24 months. See templates/dsr-api-contract.md. _Refs: GDPR Art. 12(3); 11 CCR 7021 (timelines), 7101 (record-keeping)_
- **DM-003** (medium) Personal data in a URL or query string — Send personal data in POST bodies or headers. URLs end up in server logs, browser history, analytics, and Referer headers. Use opaque, expiring tokens when a link must identify a person. _Refs: GDPR Art. 5(1)(f); GDPR Art. 32; OWASP: Information exposure through query strings_
- **FC-009** (medium) Input without a programmatic label — Associate a visible <label for="id"> (or wrap the input in <label>). Placeholders are not labels. Consent checkboxes especially need their text as the label. _Refs: WCAG 2.2 SC 1.3.1, 3.3.2, 4.1.2_
- **PT-007** (medium) Subscriptions found but no "cancel anytime"/how-to-cancel text near pricing — On the pricing and checkout pages, state the renewal terms and exactly how to cancel. _Refs: US ROSCA 15 U.S.C. 8403; California Automatic Renewal Law (Bus. & Prof. Code 17600 ff.)_
- **PP-003** (medium) Privacy policy appears to miss a required topic — Add the missing section (references/required-disclosures.md lists the contents per law). Legal review decides final wording. _Refs: GDPR Art. 13; GDPR Art. 14; CCPA/CPRA, Cal. Civ. Code 1798.130(a)(5) and 11 CCR 7011_
- **PP-006** (medium) Privacy policy last-updated date is older than 12 months or missing — Review the policy against the current product and update the date. CCPA requires an update at least every 12 months. _Refs: CCPA, Cal. Civ. Code 1798.130(a)(5)_
- **TOS-003** (medium) Terms appear to miss a standard topic — Add the missing section (references/clauses.md explains each). Legal review decides final wording. _Refs: references/clauses.md_
- **SDK-006** (medium) iOS project with third-party SDKs but no privacy manifest — Add PrivacyInfo.xcprivacy for the app (tracking domains, collected data types, required-reason APIs) and update SDKs to versions that ship their own manifests. Apple requires this for App Store submissions since 1 May 2024. _Refs: Apple: Privacy manifest files; Describing use of required reason API_
- **ALT-006** (low) Inline SVG has no accessible name and is not hidden — If the SVG is decorative, add aria-hidden="true" focusable="false". If it carries meaning, add role="img" and aria-label (or a <title>). _Refs: WCAG 2.2 SC 1.1.1_
- **ALT-008** (low) Audio element needs a transcript — Give a text transcript next to the player, or link to one. _Refs: WCAG 2.2 SC 1.2.1_
- **AL-005** (low) Media assets without a credits file or asset register — Create compliance/asset-register.md (templates/asset-register.md) and list each third-party image, icon set, font, sound, video, and model with its source and license. Mark assets made in-house or by contractors (with the assignment of rights). _Refs: Copyright law: you need a license or ownership for every asset you distribute_
- **AL-007** (low) Third-party brand logo or store badge in assets — Use official brand assets and follow each brand's guidelines (for example Apple "Download on the App Store" and Google Play badge guidelines, payment network marks). Do not alter logos or imply endorsement. _Refs: Trademark law; Apple Marketing Guidelines; Google Play badge guidelines; Visa/Mastercard brand standards_
- **BI-007** (low) Accessibility statement missing for a consumer product — Publish an accessibility statement (standard used, known limitations, contact for problems, enforcement procedure where required). The European Accessibility Act requires service providers to publish information on how services meet accessibility requirements. _Refs: European Accessibility Act, Directive (EU) 2019/882 Annex V (applies from 28 June 2025); EU Web Accessibility Directive (EU) 2016/2102 (public sector)_
- **CP-006** (low) Cookie set without Secure / HttpOnly / SameSite attributes — Set Secure and SameSite on every cookie, and HttpOnly on session and auth cookies. Prefer the __Host- prefix for session cookies. _Refs: OWASP Session Management Cheat Sheet; GDPR Art. 32_
- **KB-012** (low) Sticky or fixed element may hide the focused element — Add scroll-padding-top (equal to the sticky header height) on html, and check that focused items are not fully covered (SC 2.4.11). _Refs: WCAG 2.2 SC 2.4.11_
- **TOS-007** (low) Terms acceptance not recorded with a version — Store the accepted terms version and timestamp per user (terms_version, terms_accepted_at), and ask again when material changes take effect. _Refs: Evidence of assent (contract formation)_
- **SDK-001** (low) Tracking or data-sharing SDK found: confirm purpose, consent, contract, and disclosure — Record the SDK in the vendor register (templates/vendor-register.md): purpose, data sent, legal basis/consent gating, DPA, transfer mechanism, retention, and privacy-policy and app-store-label disclosure. Remove SDKs nobody can justify. _Refs: GDPR Art. 28 (processors), Art. 44–49 (transfers); ePrivacy Directive 2002/58/EC Art. 5(3); CCPA sale/share, Cal. Civ. Code 1798.120, 1798.140_

## 5. Items for legal or owner decision

- [needs-owner-input] DD-004 Deletion does not reach processors and third-party services — `backend/app/config.py:58` — We store no contact at the email provider; the only processor copy is the provider's send log (recipient address). Owner must confirm the provider (planned Rese
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:3` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:6` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:11` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:15` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:19` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:21` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:56` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:84` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:86` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:96` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:100` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:108` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:116` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:120` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:136` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:140` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:142` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] PP-004 Unresolved placeholder or TODO in the privacy policy — `docs/legal/privacy-policy.md:150` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-legal-review] PP-005 Code processes data the privacy policy does not mention — `docs/legal/privacy-policy.md:1`
- [needs-legal-review] PP-005 Code processes data the privacy policy does not mention — `docs/legal/privacy-policy.md:1`
- [needs-owner-input] TOS-004 Unresolved placeholder or TODO in the terms — `docs/legal/terms.md:3` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] TOS-004 Unresolved placeholder or TODO in the terms — `docs/legal/terms.md:5` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] TOS-004 Unresolved placeholder or TODO in the terms — `docs/legal/terms.md:7` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] TOS-004 Unresolved placeholder or TODO in the terms — `docs/legal/terms.md:31` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] TOS-004 Unresolved placeholder or TODO in the terms — `docs/legal/terms.md:33` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] TOS-004 Unresolved placeholder or TODO in the terms — `docs/legal/terms.md:35` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] TOS-004 Unresolved placeholder or TODO in the terms — `docs/legal/terms.md:51` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] TOS-004 Unresolved placeholder or TODO in the terms — `docs/legal/terms.md:55` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] TOS-004 Unresolved placeholder or TODO in the terms — `docs/legal/terms.md:63` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-owner-input] TOS-004 Unresolved placeholder or TODO in the terms — `docs/legal/terms.md:71` — Owner facts (legal name, address, contact, governing law, content licence, retention, transfers) are TODO(owner) markers by design; npm run legal:check blocks t
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/legal/privacy-policy.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/legal/privacy-policy.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/legal/privacy-policy.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-003 Privacy policy appears to miss a required topic — `docs/store/privacy-labels.md:1`
- [needs-legal-review] PP-006 Privacy policy last-updated date is older than 12 months or missing — `docs/store/privacy-labels.md:1`
- [needs-legal-review] TOS-003 Terms appear to miss a standard topic — `docs/legal/terms.md:1`
- [needs-legal-review] TOS-003 Terms appear to miss a standard topic — `docs/legal/terms.md:1`
- [needs-legal-review] TOS-003 Terms appear to miss a standard topic — `docs/legal/terms.md:1`
- [needs-legal-review] TOS-003 Terms appear to miss a standard topic — `docs/legal/terms.md:1`
- [needs-legal-review] TOS-007 Terms acceptance not recorded with a version — (project)

## 6. Remaining risks

- Open high: DD-004 Deletion does not reach processors and third-party services (`backend/app/config.py:58`)
- Open high: DD-009 Android app without a web account-deletion URL ((project))
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:3`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:6`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:11`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:15`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:19`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:21`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:56`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:84`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:86`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:96`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:100`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:108`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:116`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:120`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:136`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:140`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:142`)
- Open high: PP-004 Unresolved placeholder or TODO in the privacy policy (`docs/legal/privacy-policy.md:150`)
- Open high: PP-005 Code processes data the privacy policy does not mention (`docs/legal/privacy-policy.md:1`)
- Open high: PP-005 Code processes data the privacy policy does not mention (`docs/legal/privacy-policy.md:1`)
- Open high: TOS-004 Unresolved placeholder or TODO in the terms (`docs/legal/terms.md:3`)
- Open high: TOS-004 Unresolved placeholder or TODO in the terms (`docs/legal/terms.md:5`)
- Open high: TOS-004 Unresolved placeholder or TODO in the terms (`docs/legal/terms.md:7`)
- Open high: TOS-004 Unresolved placeholder or TODO in the terms (`docs/legal/terms.md:31`)
- Open high: TOS-004 Unresolved placeholder or TODO in the terms (`docs/legal/terms.md:33`)
- Open high: TOS-004 Unresolved placeholder or TODO in the terms (`docs/legal/terms.md:35`)
- Open high: TOS-004 Unresolved placeholder or TODO in the terms (`docs/legal/terms.md:51`)
- Open high: TOS-004 Unresolved placeholder or TODO in the terms (`docs/legal/terms.md:55`)
- Open high: TOS-004 Unresolved placeholder or TODO in the terms (`docs/legal/terms.md:63`)
- Open high: TOS-004 Unresolved placeholder or TODO in the terms (`docs/legal/terms.md:71`)
- Accepted risk: CC-002 Inline style fails WCAG AA contrast — ScenePlayground.jsx is a developer page that no route imports, so it does not ship. Accepted by architect; remove or exclude it in S-49 cleanup. (accepted by architect)
- Not run: cookie-consent (not detected (use --all to run)). Confirm that it does not apply.
- Static analysis cannot see runtime behavior, server configuration, third-party dashboards, contracts, or content outside the repository. Run the runtime checks below and review vendor settings.
- Laws and platform rules change. References were current when the skills were written; verify them before relying on them.

## 7. Runtime and manual verification

Record results in remediation notes. These checks are not run by `run-all.mjs`.

- [ ] Cookie consent before/after reject/accept: `node <skills>/cookie-consent/scripts/precheck.mjs <url>`
- [ ] Cookie inventory at runtime: `node <skills>/cookie-policy/scripts/inventory.mjs <root> --url <url>`
- [ ] Accessibility in a browser (contrast, ARIA): `node <skills>/color-contrast/scripts/runtime-axe.mjs <url>`
- [ ] Keyboard walk: `node <skills>/keyboard-navigation/scripts/tab-walk.mjs <url>`
- [ ] Screen reader smoke test (NVDA/VoiceOver) of sign-up, checkout, consent banner, and account deletion
- [ ] End-to-end account deletion and data export in a test environment
- [ ] Unsubscribe in a mail sandbox (one-click POST and footer link while logged out)
- [ ] Vendor dashboards: data retention, IP anonymization, DPA signed, ad personalization settings
