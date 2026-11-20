# Content

All levels of the game live here as JSON files (ADR-0003). The team writes them, the user reviews them, and the validator checks them in CI.

| Folder | What | Story |
| :--- | :--- | :--- |
| `schema/` | JSON Schema of a level file | S-04 |
| `tools/` | `validate.mjs`, `layout.mjs`, `review-pack.mjs` | S-05, S-06 |
| `bible/` | World bible and writing guide | S-08 |
| `worlds/w1/` to `worlds/w5/` | 10 level files per world | S-09 to S-13 |
| `review/` | Review packs for the user, one per world | S-09 to S-13 |

Owner: Solution Architect. See `docs/delivery/architecture.md`, section "Content design".
