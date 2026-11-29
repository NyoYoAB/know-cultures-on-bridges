# Know Cultures on Bridges

A 2.5D crossword game that teaches English. The player crosses famous bridges around the world. Each bridge has a short sentence with a blank. The player chooses the right word, and the bridge opens.

The game has 5 worlds and 50 levels. Each level also shows one cultural fact. The game works offline. A player can play as a guest, or sign in to keep progress on all devices.

## How the game works

```mermaid
flowchart LR
    P["Player"] --> W["App (React)"]
    W -->|"levels as JSON"| C["content/worlds"]
    W -->|"progress saved on device"| D[("Device storage")]
    W -.->|"optional sync, sign-in"| A["API (FastAPI)"]
    A --> DB[("Database")]
```

<sub>The app plays levels from bundled files. The API only keeps progress and the account.</sub>

The app plays all levels from files in the app bundle. The API is optional. It only keeps progress and the account.

## Quick start

You need Node.js 22 or later and Python 3.12 or later.

1. Install the dependencies and make the Python environment.

   ```sh
   npm run setup
   ```

2. Copy the backend settings file.

   ```sh
   cp backend/.env.example backend/.env
   ```

3. Open `backend/.env` and set `DEBUG=true`. The backend refuses to start with a weak secret when `DEBUG` is `false`.
4. Start the frontend and the backend.

   ```sh
   npm run dev
   ```

5. Open `http://localhost:5173`. The API runs at `http://localhost:8000`. With `DEBUG=true`, the API docs are at `/docs`.

The backend uses SQLite when `DATABASE_URL` is empty. This is enough for local work. Email sign-in uses the `console` provider, which prints the code in the backend log.

To run one part only, use `npm run dev:frontend` or `npm run dev:backend`.

## Tests

| Part | Command | Notes |
| :--- | :--- | :--- |
| Frontend lint | `npm run lint` | ESLint |
| Frontend types | `npm --prefix frontend run typecheck` | Checks the game core |
| Frontend unit tests | `npm test` | Vitest |
| Browser tests | `npm --prefix frontend run test:e2e` | Needs Chrome. The API is mocked. |
| Backend tests | `pytest -q` | Run in `backend/` with the venv on. Uses SQLite and fakes. |
| Backend lint | `ruff check app tests alembic` | Run in `backend/` |
| Content check | `npm run content:validate -- content/worlds` | Checks all 50 levels |
| Content tool tests | `npm run test:content` | |
| Legal check | `npm run legal:check` | Fails while a `TODO(owner)` marker remains. This is on purpose. |

The latest results are in [the test report](docs/delivery/test-report.md).

## Deployment

| Part | Host | Config file |
| :--- | :--- | :--- |
| API and database | Render | `backend/render.yaml` |
| Web app | Vercel | `frontend/vercel.json` |
| Android and iOS apps | GitHub Actions, then the stores | `.github/workflows/mobile.yml` |

The steps, variables, and rollback are in [the deployment guide](docs/delivery/deployment.md). A short overview is in [the operations guide](docs/operations.md).

## Mobile apps

The mobile apps wrap the web app with Capacitor. Run these commands in `frontend/`.

| Command | Result |
| :--- | :--- |
| `npm run cap:android` | Builds the web app, syncs it, and opens Android Studio |
| `npm run cap:ios` | Builds the web app, syncs it, and opens Xcode |
| `npm run cap:sync` | Builds the web app and syncs both projects |

The app ID and the sign-in URL scheme are placeholders (`com.example.knowcultures`). Change them before the first store build. See "The sign-in URL scheme" in [the deployment guide](docs/delivery/deployment.md).

## Before launch (owner)

These tasks need the owner. The code cannot do them.

- [ ] Buy a domain and set up an email sender, then set `EMAIL_SIGNIN_ENABLED=true`.
- [ ] Fill the legal identity `TODO(owner)` markers (name and contact) in the privacy policy, the terms, and the store listings.
- [ ] Open an Apple Developer account and a Google Play account.
- [ ] Move from the free hosting tiers before public launch.
- [ ] Review the content pack of each world (`review.status=approved`).
- [ ] Move from the free Render Postgres (it expires and has no backups) to a paid plan or to Neon before real players sign in.
- [ ] In Render, create the Blueprint with the file path `backend/render.yaml`.
- [ ] Create a Google Cloud OAuth client (Web application) with the redirect URI `https://<web domain>/api/auth/google/callback`. Set `GOOGLE_*` and `APP_DEEP_LINK_URL` in Render.
- [ ] Confirm the real Render API URL. If it is not `kcb-backend.onrender.com`, change the rewrite and the CSP `connect-src` in `frontend/vercel.json`.
- [ ] Choose the app URL scheme for `APP_DEEP_LINK_URL`. It must match the Capacitor `appId`.
- [ ] Choose the email provider for sign-in codes (the Resend adapter is the default). The provider becomes a data processor, and the privacy policy must name it.
- [ ] Confirm the email provider and its send-log retention (compliance finding DD-004), then name it in the privacy policy.
- [ ] Add the mobile signing and store-upload secrets listed in the deployment guide. The signed build and the uploads are untested until then.
- [ ] Set `APPLE_TEAM_ID`, `APPLE_KEY_ID`, and `APPLE_PRIVATE_KEY` (contents of the `.p8` file) in Render.
- [ ] Create an Apple Services ID with the return URL `https://<web domain>/api/auth/apple/callback`. Set `APPLE_SERVICES_ID` and `APPLE_REDIRECT_URI` in Render.
- [ ] Make sure GitHub Actions can run (billing and spending limit).
- [ ] Before App Store submission, compare the required-reason APIs in `frontend/ios/App/App/PrivacyInfo.xcprivacy` with the Xcode archive privacy report.
- [ ] Set the full public URL of `/delete-account` in the Google Play Data safety form.
- [ ] Listen to the game audio before release (follow-up F-19).

## Documentation

| Document | For |
| :--- | :--- |
| [Documentation index](docs/README.md) | All documents |
| [Developer guide](docs/developer-guide.md) | Code layout, data flow, how to change things |
| [API reference](docs/api.md) | Backend routes |
| [Operations guide](docs/operations.md) | Hosting and release |
| [Content guide](content/README.md) | How levels are made and checked |
| [CLAUDE.md](CLAUDE.md) | Start file for AI coding sessions |
