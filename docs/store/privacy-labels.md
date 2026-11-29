# Privacy labels and Data safety (draft)

Source of truth: `docs/delivery/architecture.md` (data model and API) and ADR-0008. Check every row against the final code and the privacy policy (S-38) before submission. The answers assume no third-party SDK that collects data (see [sdk-audit.md](sdk-audit.md)).

## What the app sends

| Data | When | Linked to the person | Kept | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| Sign-in identity: a keyed hash of the Google or Apple subject, or of the email | Only if the player signs in | Yes (an account) | Until the account is deleted | Account, sync |
| Email address for one-time codes | Only if the player chooses email sign-in | Yes | Hash only. The address is used to send the code. | Account |
| Progress: best stars per level | Only if the player signs in | Yes | Until the account is deleted | Sync |
| Event counts: level start, level complete, hint used, tutorial done, with level ID | Only if the player opts in | No (daily counts, no user ID, device ID or IP) | 13 months | Analytics |
| Error reports: message, trimmed stack, app version, platform | Only if the player opts in | No | 30 days | App functionality, bug fixing |

Settings, audio choices and guest progress stay on the device.

## Apple privacy labels

| Data type | Collected | Linked to the user | Used for tracking |
| :--- | :--- | :--- | :--- |
| Contact info: email address | Yes, only with email sign-in | Yes | No |
| Identifiers: user ID | Yes, only with sign-in | Yes | No |
| Gameplay content: progress (best stars per level) | Yes, only with sign-in | Yes | No |
| Usage data: product interaction | Yes, only with opt-in | No | No |
| Diagnostics: crash data | Yes, only with opt-in | No | No |
| Everything else | No | | |

Tracking: none. The app does not ask for App Tracking Transparency.

## Google Data safety

| Question | Answer |
| :--- | :--- |
| Does the app collect or share user data? | Collects: yes, optional. Shares: no. |
| Data collected | Email address (optional). User IDs (optional). Game progress as app activity (optional, linked, only with sign-in). App interactions for analytics (optional, opt-in). Crash logs and diagnostics (optional, opt-in). |
| Is collection optional? | Yes, for all of it |
| Is data encrypted in transit? | Yes (HTTPS) |
| Can users ask for deletion? | Yes: in-app account deletion (S-33, S-37) and the web page `/delete-account` (full URL: [OWNER TO CONFIRM: web domain], see [deployment](../delivery/deployment.md)) |
| Data shared with third parties | None. The email provider processes the one-time code emails for the app. Confirm in the policy how each store counts this. |
| Independent security review | No |

## Open points for the user

- The email provider (planned: Resend) is a processor. Confirm how each store wants it declared.
- Apple requires Sign in with Apple when other third-party sign-in is offered. S-32 provides it.
