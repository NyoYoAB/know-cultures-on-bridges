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

## Amendment 2026-11-23: Apple token revocation at account deletion (S-32)

App Store rule 5.1.1(v) asks an app with Sign in with Apple to revoke the Apple tokens of a deleted account. The user chose **re-confirm at deletion**:

- The server still stores no Apple token.
- When a player with an Apple identity deletes the account, the app asks them to sign in with Apple again: `POST /api/me/delete/apple` gives a URL with a 10-minute deletion ticket, and the normal Apple redirect follows. The ticket is kept in an HttpOnly cookie and is not a session token.
- The callback checks that the `id_token` belongs to the Apple identity of the same account. It exchanges the fresh code at `https://appleid.apple.com/auth/token` (client secret: a 5-minute ES256 JWT signed with the .p8 key), revokes the refresh token (or the access token if no refresh token comes back) at `/auth/revoke`, and deletes the account in the same request.
- A failed revocation never blocks the deletion: the account is deleted and a warning without personal data is logged. If the player cancels the Apple step, the app can delete with `appleRevocation: "skipped"`.
- A normal Apple sign-in clears the deletion ticket cookie, so an abandoned deletion never turns a later sign-in into a deletion.
- Rejected: storing the Apple refresh token at sign-in (a long-lived secret for each user in the database); deleting without revocation (store review risk).
- New secrets: `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`. Production refuses to start with `APPLE_SERVICES_ID` set but without them.
