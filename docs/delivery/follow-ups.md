# Follow-ups

Owner: Solution Architect. Non-blocking review notes and known gaps. Every open item is fixed, or accepted in writing by the user, before the release PR (S-48).

| # | From | Item | Owner | Target | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| F-01 | test on #57 | Strict types in the sync body: refuse `true`, `2.0` and `"2"` for `bestStars`, and `"yes"` for `tutorialDone` (Pydantic strict mode). | architect | before S-36 | open |
| F-02 | test on #57 | A range check on `firstCompletedAt`: not before 2026-01-01 and not more than 1 day in the future. | architect | before S-36 | open |
| F-03 | test on #57 | Docs: a user ID in the body gives 422 (unknown fields are refused); it is not "ignored". Fix the S-29 wording in plan.md and the API contract. | architect | with F-01 | open |
| F-04 | test on #57 | Run the API tests on Postgres in CI (so far only SQLite). | cicd | S-02 follow-up | open |
| F-05 | test on #55 | Skip-link focus order on the dev server under StrictMode. react says 2994456 fixes it; test re-checks on a real Tab. | react, test | before S-43, S-44 | check |
| F-06 | test on #54 | Make the e2e step strict (remove `--if-present`) after #56 merges. Run ruff on `alembic/` too. | cicd | S-02 follow-up | open |
| F-07 | Organiser | Content CI uses an explicit path (`content:validate -- content/worlds`), and `--release` on PRs into main. The validator now fails on a missing path and on 0 files in release mode. | cicd | S-07 | open |
| F-08 | test on #51 | Validator warnings for guide limits that nothing checks yet: explanation length (20 words), blanks and hints per world, max grid per world. | architect | before S-11 | open |
| F-09 | test on #51 | Check each `sentence.bridge` against the bridge IDs in the world bible. | architect | before S-11 | open |
| F-10 | architect | Email sign-in stays off in production (`EMAIL_SIGNIN_ENABLED=false`) until the user has a domain and a sender. A launch TODO. | user, architect | before public launch | open |
| F-11 | architect | #53 was merged with commit 7ebe27e (layout-search fix) after test's check. test re-checks it on develop. | test | now | open |
| F-12 | Organiser | Facts: each fact is checked against a source that allows fetching (Britannica refuses automated fetches), with the URL and a quote recorded; `--release` refuses unverified facts. | architect | each world | in progress |
| F-13 | test on #58 | The busy spinner turns forever under reduced motion. Use a static or pulsing indicator. Also test the kit with the app's `data-text-size` setting once react wires it. | ui, test | before S-43 | open |
| F-14 | test on #59 | Frame-time AC of S-15 is not measured. Measure it on real devices. | test | S-45 | open |
| F-15 | Organiser | World 1 facts: record verbatim quotes (under 125 characters); the in-game text says no more than its quote. All 10 recorded on 2026-11-20. | architect | before release | done |
