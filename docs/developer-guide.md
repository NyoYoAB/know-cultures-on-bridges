# Developer guide

This guide shows where the code is and how the parts work together. For setup, see the [README](../README.md). For backend routes, see the [API reference](api.md).

## Repository layout

| Folder | Content |
| :--- | :--- |
| `frontend/` | React app (Vite), Pixi scene, Capacitor projects (`android/`, `ios/`) |
| `backend/` | FastAPI API, Alembic migrations, pytest tests |
| `content/` | Level JSON files, JSON Schema, validator and review tools |
| `scripts/` | `setup.js`, `dev.js`, `check-legal.mjs` |
| `docs/` | Guides, legal drafts (`legal/`), store text (`store/`), delivery records (`delivery/`) |
| `compliance/` | Compliance audit report and findings |
| `.github/workflows/` | `ci.yml`, `content.yml`, `mobile.yml` |

## System overview

```mermaid
flowchart TB
    subgraph Client["Frontend (frontend/src)"]
        PG["pages and features<br/>(React)"]
        CORE["game/core<br/>(pure rules)"]
        SC["scene<br/>(Pixi engine)"]
        ST["storage<br/>(device key-value)"]
        SY["services/sync"]
        PG --> CORE
        PG --> SC
        PG --> ST
        ST --> SY
    end
    subgraph Server["Backend (backend/app)"]
        RT["routers"] --> SV["services"] --> DB[("SQLite or Postgres")]
    end
    SY -->|"HTTPS and Bearer token"| RT
    PG -->|"sign-in"| RT
    LV["content/worlds JSON"] -->|"bundled at build"| PG
```

<sub>The game core, the scene, and storage sit under the React pages.</sub>

The game core has no UI code. The scene draws the bridges. The React layer joins the two.

## Frontend

| Folder in `frontend/src` | Job |
| :--- | :--- |
| `pages/` | One component for each route |
| `features/` | Level play, world map, tutorial, account, privacy, legal text, update prompt |
| `components/ui/` | Shared buttons, dialogs, sheets, toggles |
| `components/game/` | Puzzle parts: sentence blanks, choice tray, HUD, result screen |
| `game/core/` | Grid, choices, session, stars, unlocks, bridge types. Pure functions. |
| `scene/` | Pixi engine, bridge drawing, character, sky, water, weather, effects |
| `context/` and `hooks/` | Providers and hooks for auth, progress, settings, audio, consent |
| `storage/` | Device storage (`idb-keyval`) for progress, settings, consent |
| `services/` | Sync runner, audio, text-to-speech, diagnostics, native helpers, PWA |
| `config/config.js` | Build-time settings (`VITE_*`) |
| `i18n/en.js` | All player-facing text |

### Routes

| Path | Page |
| :--- | :--- |
| `/` | Home |
| `/worlds` | World map |
| `/level/:levelId` | Level play |
| `/settings`, `/settings/privacy` | Settings, privacy choices |
| `/privacy`, `/legal`, `/accessibility` | Policy, terms, accessibility statement |
| `/delete-account` | Public page that explains account deletion |
| `/auth/success`, `/auth/error`, `/auth/deleted`, `/auth/delete-error` | Return pages after sign-in or deletion |

### Level play flow

```mermaid
sequenceDiagram
    participant P as Player
    participant L as LevelPlay
    participant C as game/core
    participant E as Scene engine
    participant S as Storage
    P->>L: Choose a word
    L->>C: answer(session, choice)
    C-->>L: right or wrong
    L->>E: Open the bridge (right answer)
    E-->>L: Animation ends
    L->>L: Show next sentence
    L->>S: Save stars (last sentence)
```

<sub>The player answer opens the bridge, and the app then saves the stars.</sub>

The app saves stars on the device first. The sync service then sends them to the API when a token exists.

### Progress and sync

```mermaid
stateDiagram-v2
    [*] --> Guest
    Guest --> SignedIn: Sign in
    SignedIn --> Guest: Sign out or 401
    state SignedIn {
        [*] --> Idle
        Idle --> Syncing: Level done or network back
        Syncing --> Idle: PUT answered
        Syncing --> Waiting: Error
        Waiting --> Syncing: Backoff ends
    }
```

<sub>A signed-in player syncs progress. A guest keeps it on the device.</sub>

The server keeps the higher star count for each level (max merge, ADR-0004). A guest keeps all progress on the device.

## Backend

| File or folder in `backend/app` | Job |
| :--- | :--- |
| `main.py` | App, middleware order, routers, `/health` |
| `config.py` | Settings and the checks that stop an unsafe start |
| `routers/` | `auth_google`, `auth_apple`, `auth_email`, `me`, `progress`, `diagnostics` |
| `services/` | Tokens, identities, rate limits, mail, account deletion, progress merge |
| `middleware/security.py` | Security headers and the body size limit (64 KB) |
| `models/` | SQLAlchemy tables |

Migrations are in `backend/alembic/`. They run at each start on Render.

### Data model

```mermaid
erDiagram
    users ||--o{ identities : has
    users ||--o{ level_progress : has
    users ||--o| user_flags : has
    users {
        uuid id
        datetime created_at
        datetime last_seen_at
    }
    identities {
        string provider
        string subject_hash
    }
    level_progress {
        string level_id
        int best_stars
    }
    user_flags {
        bool tutorial_done
    }
    email_codes {
        string subject_hash
        string code_hash
        int attempts
    }
    event_counts {
        date day
        string name
        string level_id
        int count
    }
    client_errors {
        string app_version
        string platform
        string message
    }
```

<sub>Three tables have no user ID.</sub>

The last three tables hold no user ID. The API stores no email address. It stores an HMAC hash (`subject_hash`) made with `IDENTITY_PEPPER`.

### Settings

This table gives names only. `backend/.env.example` lists them with comments. The defaults are in `backend/app/config.py`.

| Name | Purpose |
| :--- | :--- |
| `DEBUG` | `true` turns on `/docs` and allows weak secrets. Local only. |
| `JWT_SECRET_KEY`, `IDENTITY_PEPPER` | Random secrets, 32 characters or more |
| `DATABASE_URL` | Postgres URL. Empty means SQLite in `kcb-dev.db`. |
| `APP_BASE_URL`, `CORS_ORIGINS` | Web app origin and the allowed origins |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Google sign-in |
| `APPLE_SERVICES_ID`, `APPLE_REDIRECT_URI`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` | Sign in with Apple and token revocation |
| `APP_DEEP_LINK_URL` | Return link for native sign-in |
| `EMAIL_SIGNIN_ENABLED`, `EMAIL_PROVIDER`, `EMAIL_API_KEY`, `EMAIL_FROM` | Email code sign-in |
| `TRUSTED_PROXY_HOPS` | Number of proxies in front of the app |

Frontend settings are set at build time: `VITE_API_URL`, `VITE_APP_SCHEME`, `VITE_FEATURE_EMAIL_SIGNIN`, and `VITE_FEATURE_APPLE_SIGNIN`. Never put a secret in a `VITE_*` value.

## Content

Each level is one JSON file in `content/worlds/w<N>/`. The schema is `content/schema/level.schema.json`. The validator also checks grids, crossings, and answers.

```sh
npm run content:validate -- content/worlds
```

The last line of the output is `50 level file(s) checked: 0 error(s), 0 warning(s)`. See the [content guide](../content/README.md) and the [world bible](../content/bible/worlds.md).

## Common tasks

| Task | Steps |
| :--- | :--- |
| Add a backend route | Add it in `routers/`. Add a test in `backend/tests/`. Update the [API reference](api.md). |
| Add a table or column | Change `models/`. Run `alembic revision --autogenerate -m "name"` in `backend/`. Check the new file. |
| Change player text | Edit `frontend/src/i18n/en.js`. |
| Change a level | Edit the JSON file. Run the content check. |
| Change what data the app uses | Update `docs/legal/privacy-policy.md` in the same PR. |

## Checks before a PR

Run the lint, the unit tests, the browser tests, `pytest -q`, and the content check. The commands are in the README, section "Tests". CI runs the same checks.
