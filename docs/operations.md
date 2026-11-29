# Operations guide

This guide gives an overview of hosting, release, and checks. The full steps, variables, and rollback are in the [deployment guide](delivery/deployment.md). Do not copy values from that guide into other places.

## Hosting

```mermaid
flowchart LR
    U["Player"] --> V["Vercel<br/>web app (frontend/)"]
    U --> M["Mobile apps"]
    V -->|"/api/auth/* rewrite"| R["Render<br/>API (backend/)"]
    V -->|"API calls from the browser"| R
    M -->|"API calls (VITE_API_URL)"| R
    R --> PG[("Render Postgres")]
    GH["GitHub Actions"] -->|"tag v*"| M
    GH -->|"CI on each PR"| V
```

<sub>The web app and the apps call one API on Render.</sub>

The web app and the API run on free tiers with the default host URLs. There is no custom domain yet.

| Part | Host | Config | Deploys when |
| :--- | :--- | :--- | :--- |
| API | Render (Frankfurt) | `backend/render.yaml` | A push to `main` (auto deploy) |
| Database | Render Postgres | `backend/render.yaml` | Linked to the API by `DATABASE_URL` |
| Web app | Vercel | `frontend/vercel.json` | Set up in the Vercel dashboard |
| Mobile apps | GitHub Actions | `.github/workflows/mobile.yml` | A tag `v*`, or a manual run |

## Release path

```mermaid
flowchart LR
    S["Story branch"] -->|"PR, CI green"| D["develop"]
    D -->|"release PR"| M["main"]
    M --> RD["Render deploy"]
    M --> VD["Vercel deploy"]
    M -->|"tag v*"| MB["Mobile build"]
```

<sub>Story PRs go to develop. The release PR goes to main.</sub>

Each story PR goes into `develop`. A release PR moves `develop` into `main`. The owner merges the release PR.

## CI

| Workflow | Runs | Checks |
| :--- | :--- | :--- |
| `ci.yml` | Each PR | Backend lint and tests, Postgres migrations (up and down), frontend lint, types, tests with coverage, build, browser tests |
| `content.yml` | Content changes | Level validation. Releases use the `--release` gate. |
| `mobile.yml` | Tag `v*`, or manual | Android AAB and iOS archive. Signed only with all secrets present. |

## Health check

```sh
curl https://<service>.onrender.com/health
```

The answer is `{"status":"healthy"}`. The free API service sleeps when idle, so the first call can be slow.

## Rules

| Rule | Reason |
| :--- | :--- |
| Never rotate `IDENTITY_PEPPER` | All stored identities would stop matching |
| A new `JWT_SECRET_KEY` signs out all players | Tokens use this key |
| Do not run `alembic downgrade` in production | Migrations are additive, so old code runs on the new schema |
| `DEBUG` stays `false` in production | The app refuses to start with `DEBUG=true` in production |
| `TRUSTED_PROXY_HOPS` is the number of proxies in front of the app | The rate limits need the real client address |
| Never write a secret in Git, in a PR, or in a chat | Set each secret in the host dashboard |

## Release checks

| Check | Command or place |
| :--- | :--- |
| Legal drafts have no open owner marker | `npm run legal:check` (fails today by design) |
| No store placeholder is left | `grep -rn "OWNER TO CONFIRM" docs/store` |
| Content is valid for release | `npm run content:validate -- --release content/worlds` |
| Known risks are listed | [Release risks](delivery/deployment.md#release-risks) |

The list of owner tasks is in the README, section "Before launch (owner)".
