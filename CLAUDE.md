# CLAUDE.md

Know Cultures on Bridges is a 2.5D crossword game that teaches English. Stack: React and Vite (Pixi scene, Capacitor mobile) in `frontend/`, FastAPI in `backend/`, level JSON in `content/`.

Read these first:

1. `README.md` for setup, tests, deployment, and the owner task list.
2. `docs/developer-guide.md` for the code layout and flows.
3. `docs/api.md` for the backend routes.

This file describes the code at commit `5b8fea3` on `develop` (2026-11-28). If the code changed after that commit, run `git log 5b8fea3..HEAD --stat` and update only the docs that the change touches.

## Entry points

| Part | File |
| :--- | :--- |
| Backend | `backend/app/main.py` |
| Frontend | `frontend/src/main.jsx` and `frontend/src/App.jsx` |
| Game rules | `frontend/src/game/core/index.js` |
| Scene | `frontend/src/scene/engine/index.js` |
| Settings | `backend/app/config.py`, `frontend/src/config/config.js` |

## Rules

- Work on a branch from `develop`. Open a PR into `develop`. Never push to `main`.
- Never commit a secret. `backend/.env` is not in Git.
- Do not change `docs/legal/` text. The owner fills the `TODO(owner)` markers.
- Do not change a level in `content/worlds/` without `npm run content:validate -- content/worlds`.
- When the code changes data use, change `docs/legal/privacy-policy.md` in the same PR.
- Write docs in ASD-STE100 Simplified Technical English. Check them with `node ~/.claude/skills/ai-delivery-team/scripts/docs-check.mjs`.

## Commands

| Task | Command |
| :--- | :--- |
| Set up | `npm run setup` |
| Run both parts | `npm run dev` |
| Frontend tests | `npm test` |
| Backend tests | `pytest -q` (in `backend/`) |
| Content check | `npm run content:validate -- content/worlds` |
