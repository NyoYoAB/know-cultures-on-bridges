# API reference

The routes are in `backend/app/routers/`. With `DEBUG=true`, a live description is at `/docs`.

## Rules for all routes

| Rule | Detail |
| :--- | :--- |
| Sign-in | A guarded route needs the header `Authorization: Bearer <token>`. The user ID comes only from the token. |
| Unknown token or deleted user | Answer 401 |
| Body size | 64 KB at most. A larger body gets 413. |
| Unknown JSON fields | Refused with 422 |
| CORS | Only the origins in `CORS_ORIGINS`. No cookies. |
| Rate limit | Answer 429 with `Retry-After` |

## Routes

| Method and path | Guard | Purpose |
| :--- | :--- | :--- |
| `GET /health`, `GET /` | None | Returns `{"status":"healthy"}` |
| `GET /api/auth/google` | Rate limit (30 per 15 min per IP) | Starts Google sign-in |
| `GET /api/auth/google/callback` | Rate limit | Ends Google sign-in, then redirects to the app |
| `GET /api/auth/apple` | Rate limit | Starts Sign in with Apple |
| `POST /api/auth/apple/callback` | Rate limit | Ends Sign in with Apple |
| `GET /api/auth/apple/delete` | Rate limit | Asks Apple again before account deletion |
| `POST /api/auth/email/start` | `EMAIL_SIGNIN_ENABLED`; 3 per 15 min per address; 10 per hour per IP | Sends a 6-digit code. Answers 202. |
| `POST /api/auth/email/verify` | `EMAIL_SIGNIN_ENABLED`; 30 per 15 min per IP | Checks the code. Returns `{"token": ...}`. |
| `GET /api/me` | Bearer | Returns `userId`, `providers`, `createdAt` |
| `GET /api/me/export` | Bearer | Downloads all server data of the user as JSON |
| `DELETE /api/me` | Bearer | Deletes the account. Answers 204. |
| `POST /api/me/delete/apple` | Bearer; rate limit | Starts the Apple re-confirmation for deletion |
| `GET /api/progress` | Bearer | Returns stars for each level and `tutorialDone` |
| `PUT /api/progress` | Bearer | Merges the sent progress (higher stars win). Returns the result. |
| `POST /api/diagnostics/events` | 60 per 10 min per IP | Counts events. Answers 204. |
| `POST /api/diagnostics/errors` | 20 per 10 min per IP | Stores one app error. Answers 204. |

The app calls the two diagnostics routes only after the player allows diagnostics.

## Examples

Send progress. Replace `$TOKEN` with the token from sign-in.

```sh
curl -X PUT http://localhost:8000/api/progress \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"levels":[{"levelId":"w1-l01","bestStars":3}],"tutorialDone":true}'
```

The answer is JSON with `levels`, `tutorialDone`, and `serverTime`. `levelId` must match `w<digit>-l<2 digits>`. `bestStars` is 1 to 3.

Request an email code. This needs `EMAIL_SIGNIN_ENABLED=true`.

```sh
curl -X POST http://localhost:8000/api/auth/email/start \
  -H "Content-Type: application/json" \
  -d '{"email":"player@example.com"}'
```

With `EMAIL_PROVIDER=console`, the backend log shows the code.

Send a diagnostics event.

```sh
curl -X POST http://localhost:8000/api/diagnostics/events \
  -H "Content-Type: application/json" \
  -d '{"events":[{"name":"level_start","levelId":"w1-l01"}]}'
```

The allowed event names are `level_start`, `level_complete`, `hint_used`, and `tutorial_done`.

## Sign-in flow

```mermaid
sequenceDiagram
    participant A as App
    participant B as Browser
    participant API as API
    participant G as Google
    A->>B: Open /api/auth/google
    B->>API: GET /api/auth/google
    API-->>B: Redirect to Google
    B->>G: Player signs in
    G-->>B: Redirect with code
    B->>API: GET /api/auth/google/callback
    API-->>B: Redirect to /auth/success#token=...
    B-->>A: Web: same page. Native: app link.
```

<sub>The token returns in the URL fragment, so it stays out of server logs.</sub>

The API puts the token in the URL fragment, so it does not reach server logs. The app checks a nonce, then removes the fragment. The state cookie stays on the web domain, so `vercel.json` sends `/api/auth/*` to Render.

## Error bodies

The tests in `backend/tests/` show the error body of each route. This guide does not list them.
