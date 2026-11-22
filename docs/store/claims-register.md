# Claims register

Status values: `ok` has evidence now. `at release` is true only when the named condition is met, and the release PR must check it. Remove any claim that stays unproven.

| # | Claim in the listing | Evidence | Status |
| :--- | :--- | :--- | :--- |
| C1 | Word game for people who learn English | Brief and requirements, section 1 | ok |
| C2 | Five worlds and about 50 levels | File count in `content/worlds/` and `npm run content:validate -- --release` | at release |
| C3 | Levels from A1 to B2 | CEFR tag on every level, checked by the validator (FR-08) | at release |
| C4 | Sentences link to cultural facts with a named source | Each level has a fact and a source, checked by the validator | at release |
| C5 | Hints and stars | Game core rules (S-04) | ok |
| C6 | 2.5D illustrated world, music, sound effects, spoken sentences, each can be turned off | FR-13 settings, S-27, device tests (S-45) | at release |
| C7 | Play offline | PWA and native shell, FR-11, offline e2e test | at release |
| C8 | No account needed to play | Guest-first design (ADR-0005), e2e journey (S-43) | at release |
| C9 | Optional sign-in keeps progress on more than one device | S-30, S-31, S-32, S-36 | at release |
| C10 | Free to play, with no ads | No ad SDK in [sdk-audit.md](sdk-audit.md), no purchase code in the app | at release |
| C11 | Ages 13 and up | Requirements NFR-03, terms and age notice (S-38) | at release |
| C12 | Sends no data unless you sign in or share anonymous diagnostics | Data inventory and diagnostics API (S-29, S-34), [privacy-labels.md](privacy-labels.md) | at release |

## Claims that must not appear

- Anything about who or what wrote the content, in either direction.
- "Fluent in X days", test scores, "proven", "best", "number one", or any result promise.
- "Fully private" or "no tracking" without the exact condition in C12.
- Awards, ratings, reviews, download counts, or endorsements.
- Any country, culture or religion described as one block ("how Asians live"). The worlds are fictional and inspired by regions.
