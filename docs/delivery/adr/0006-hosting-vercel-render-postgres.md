# ADR-0006: Hosting on Vercel, Render and managed Postgres

Status: proposed (gate 2) · Date: 2026-11-20

## Context

The game is a static app plus a small API. Play never needs the API. No budget is stated (A14). Render's disk is not kept between deploys, so durable data needs a database service.

## Decision

- Web app on **Vercel** (`deploy-vercel-frontend`): static build, SPA fallback, security headers and CSP, PWA service worker.
- API on **Render** (`deploy-render-backend`), one instance, health check on `/health`.
- **Managed Postgres** for identities and progress. Default: Neon (serverless Postgres); alternative: Render Postgres on a paid plan. The final choice follows the user's budget answer.
- SQLAlchemy 2 + Alembic migrations. Local development uses Postgres in Docker; fast unit tests use SQLite in memory where the SQL is portable, and CI runs the API tests once against a Postgres service container.

## Options rejected

| Option | Why not |
| :--- | :--- |
| Render free Postgres | Free databases on Render expire after a limited time (check the current terms); not fit for production. |
| One container host for everything (Fly.io, Railway) | Possible, but no installed skill; Vercel's CDN is better for large art files. |
| SQLite file on Render | The disk is not kept. |

## Consequences

- A free API instance sleeps; the first sync after idle is slow, but play is not affected.
- The CI/CD engineer checks prices and plan limits at deploy time; they are not written into the design.
