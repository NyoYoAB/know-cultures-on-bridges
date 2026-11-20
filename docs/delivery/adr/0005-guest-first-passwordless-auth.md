# ADR-0005: Guest first, passwordless sign-in (Google, Apple, email code)

Status: proposed (gate 2) · Date: 2026-11-20

## Context

Sign-in is optional (FR-10) with email and Google (A16). App Store Review Guideline 4.8 requires an app that offers a third-party login such as Google to also offer an equivalent login that limits data to name and email, lets the user hide the email, and does not track. Sign in with Apple meets this. Minimum data (NFR-03), no secrets in the client (NFR-02).

## Decision

- Guest play by default. Sign-in is offered after the tutorial and in settings, never as a wall.
- **Google**: OAuth on the backend with a state cookie, a login nonce, and the JWT in the URL fragment (`google-oauth-jwt-auth`), with the mobile deep-link return.
- **Apple**: the same server flow with Apple's `form_post` callback. The backend verifies the `id_token` against Apple's public keys.
- **Email**: a 6-digit one-time code, valid 10 minutes, max 5 attempts, rate limited per email hash and per IP. `/start` always returns 202 (no account enumeration). No passwords.
- The backend stores only `HMAC-SHA256(IDENTITY_PEPPER, provider subject or normalised email)`. No email, name or provider token is stored. One user can link more than one identity.
- Session: HS256 JWT, 30 days, `sub` = user UUID, kept in `localStorage` as in the skill. A strict CSP with no third-party scripts reduces the XSS risk. On expiry the app signs out quietly and the player keeps playing as a guest with the local data.

## Options rejected

| Option | Why not |
| :--- | :--- |
| Email + password | Password storage, reset flows, and breach risk for little gain. |
| Google only | Fails App Store rule 4.8 and excludes players without Google. |
| Firebase Auth or Auth0 | Third-party SDK in the client, an extra processor in the privacy policy, cost at scale. |
| httpOnly cookie sessions | Cross-site cookies are unreliable in Capacitor web views and Safari; Bearer tokens match the skills. |

## Consequences

- Needs an email-sending service and a sender domain (open question for the user).
- Sign in with Apple needs an Apple Developer account (needed for the store anyway).
