# Privacy Policy

**DRAFT - [LEGAL REVIEW REQUIRED]** · Last updated: 2026-11-23

<!-- Source of facts: docs/delivery/architecture.md (data model, API), ADR-0005 (sign-in), ADR-0006 (hosting),
ADR-0008 (diagnostics), backend/app (code), docs/store/privacy-labels.md. Every "TODO(owner)" marker blocks
the release check (npm run legal:check). Change this page when the code changes. -->

## Summary

- **Who we are:** [TODO(owner): legal name of the person or company that runs the game], [TODO(owner): postal address].
- **What we collect:** nothing, if you play as a guest. If you sign in: a keyed hash of your sign-in identity and your level stars. If you allow diagnostics: anonymous daily counts and error reports.
- **Why:** to keep your progress in step on your devices, and (only if you allow it) to fix bugs and improve the levels.
- **Who we share it with:** only service providers that run the game for us (hosting, database, sign-in email). We do not sell your data. The game shows no ads and does not track you across other apps or websites.
- **Your choices:** play without an account; use **Download my data** or **Delete my account** in the app settings; turn diagnostics on or off in the privacy settings. Contact: [TODO(owner): privacy contact email].

## 1. Who is responsible for your data

[TODO(owner): legal name] ("we", "us") is responsible for your personal data when you use Know Cultures on Bridges on the web ([TODO(owner): web address]), on iOS, and on Android.

Contact: [TODO(owner): privacy contact email], [TODO(owner): postal address].

## 2. The data we collect

### Guest play (no account)

You can play the whole game without an account. Your progress, settings, and choices stay on your device (browser storage or app storage). We do not receive them.

### If you sign in

Sign-in is optional. It keeps your progress the same on all your devices.

| Data | When | What we keep |
| :--- | :--- | :--- |
| Google account identifier | You choose "Sign in with Google" | Only a keyed hash (HMAC-SHA256) of the identifier. We do not ask Google for your name, email address, or picture. |
| Apple account identifier | You choose "Sign in with Apple" | Only a keyed hash of the identifier. We do not ask Apple for your name or email address. |
| Email address | You choose "Sign in with email" | Only a keyed hash of the address. We use the address once, to send you a 6-digit code. We do not keep the address. |
| One-time sign-in code | With email sign-in | A hash of the code. It is valid for 10 minutes and for 5 tries. We delete it when you use it or soon after it expires. |
| Account record | When your account is made | A random account ID, the date it was made, and the date you last used it. |
| Game progress | When the app syncs | The best stars for each level, the date you first completed it, and whether you finished the tutorial. |

### If you allow diagnostics

Diagnostics are off until you choose "Allow" in the app. You can turn them off at any time in the privacy settings of the app.

| Data | What we keep |
| :--- | :--- |
| Game events: level started, level completed, hint used, tutorial done, with the level number | Only a count per day. No account ID, device ID, or IP address. |
| Error reports: error message, a shortened technical trace, app version, platform (web, Android, iOS) | The app and the server remove web addresses with parameters, tokens, email addresses, and IP addresses before the report is kept. No account ID, device ID, or IP address. |

### Technical data

When your device connects to our servers, they receive your IP address and technical request data (time, address of the request, browser or app type).

- Our API uses your IP address only in memory, to limit repeated tries (for example, too many sign-in attempts). It does not store or log it.
- Our hosting providers (section 5) keep their own technical request logs to run and protect their service, for the period set by each provider. [TODO(owner): confirm the log retention of Vercel and Render for the chosen plans]

We do not use cookies on the web, except three short-lived cookies during sign-in (section 9).

## 3. How we use your data and our legal bases

| Purpose | Data | Legal basis (GDPR and UK GDPR) |
| :--- | :--- | :--- |
| Sign you in and keep your account | Identity hash, account record | Contract (you asked for an account) |
| Sync your progress between devices | Game progress | Contract |
| Send you a sign-in code | Email address (used once) | Contract |
| Protect the service from abuse (rate limits) | IP address in memory only | Legitimate interests: keeping the game safe and available |
| Fix bugs and improve level difficulty | Event counts, error reports | Consent (you can withdraw it at any time in the privacy settings of the app) |

We do not make decisions about you by automated means that have legal or similarly significant effects. We do not use your data for advertising or profiling.

## 4. Pronunciation and voices

The game speaks words with the voice of your device or browser (text-to-speech). The text is game content, not your personal data. Some browsers use voices from the browser maker's online service; then your browser sends the text to that service under the browser maker's own privacy policy.

## 5. Who we share data with

We share data only with service providers that process it for us, under contract:

| Recipient | Purpose | Location |
| :--- | :--- | :--- |
| Vercel Inc. (web hosting) | Serves the web app and forwards sign-in requests to our API | Global edge network; company in the USA |
| Render Services, Inc. (API hosting and database) | Runs our API and stores account and progress data | Servers in Frankfurt, Germany; company in the USA |
| [TODO(owner): email provider, planned Resend, Inc.] (email delivery) | Sends the sign-in code email. Only used when email sign-in is turned on. | [TODO(owner): location of the email provider] |

[TODO(owner): if the database moves from Render Postgres to another provider (for example Neon), name it here before the move.]

When you choose Google or Apple sign-in, you use your account with Google LLC or Apple Inc. They handle that sign-in under their own privacy policies. They send us only the account identifier described in section 2. When you delete an account that uses Apple sign-in, we send Apple a request to revoke our access (section 7).

We may disclose data when the law requires it, or to protect the rights and safety of players or others.

We do not sell personal information, and we do not share it for cross-context behavioural advertising.

## 6. International transfers

Some service providers in section 5 are companies in the USA. Data can therefore be processed outside the EEA and the UK. We protect these transfers with [TODO(owner): transfer mechanism for each provider, for example the EU-US Data Privacy Framework where the provider is certified, or the Standard Contractual Clauses in the provider's data processing agreement]. To get a copy of the safeguards, contact [TODO(owner): privacy contact email].

## 7. Your rights

You can ask to access, correct, export, or delete your data, to restrict its use, and to object to processing based on legitimate interests. Where we use consent (diagnostics), you can withdraw it at any time. You can complain to a data protection authority, for example the authority where you live. [TODO(owner): name the lead authority if you have one]

California and other US state residents have similar rights: to know, delete, and correct personal information. We do not discriminate against you for using these rights: you get the same game, at the same (zero) price. We do not sell or share personal information. We do not collect sensitive personal information (as defined by the CPRA), so there is nothing to limit.

**How to exercise your rights:**

- **Download your data:** the **Download my data** button in the app settings gives you a file with everything we keep about your account.
- **Delete your account:** the **Delete my account** button in the app settings removes your account, your identity hashes, and your progress from our database at once. The data on your device stays until you clear it or uninstall the app. If you signed in with Apple, the app asks you to sign in with Apple once more: we then tell Apple to revoke our access to your Apple sign-in, and delete the account in the same step. We do not keep any Apple token. If you skip this step, or Apple does not answer, we still delete the account; you can then remove the app yourself at appleid.apple.com under Sign in with Apple.
- **Anything else:** email [TODO(owner): privacy contact email]. We may ask you to sign in, to confirm that the account is yours. We answer within one month (GDPR) or 45 days (US state laws); we tell you if we need more time.

Diagnostics data has no link to you, so we cannot find, export, or delete the reports of one person.

## 8. How long we keep data

| Data | How long |
| :--- | :--- |
| Account, identity hashes, progress | Until you delete your account. [TODO(owner): decide if accounts with no sign-in for 24 months are deleted automatically] |
| Email sign-in code | At most 10 minutes, then deleted |
| Event counts (diagnostics) | 13 months |
| Error reports (diagnostics) | 30 days |
| Database backups | Deleted data can stay in the hosting provider's backups until they expire. [TODO(owner): backup period of the chosen database plan] |

## 9. Cookies and device storage

We do not use advertising or analytics cookies.

During Google or Apple sign-in, our server sets three cookies (`kcb_oauth_state`, `kcb_oauth_nonce`, `kcb_oauth_platform` for Google; `kcb_apple_state`, `kcb_apple_nonce`, `kcb_apple_platform` for Apple). When you confirm an account deletion with Apple, a fourth cookie (`kcb_apple_delete`) holds a signed deletion request for the same 10 minutes. They protect the sign-in against forgery, last at most 10 minutes, and are deleted when the sign-in ends. They are strictly necessary, so they need no consent.

The app keeps your progress, settings, consent choices, and (when signed in) your sign-in token on your device. This storage is necessary for the game to work. You can delete it by clearing the site data in your browser or by uninstalling the app.

## 10. Mobile app permissions

The app does not ask for access to your camera, microphone, contacts, photos, or location. It uses no advertising identifier and does not ask for App Tracking Transparency.

## 11. Security

All connections use HTTPS. We store sign-in identities only as keyed hashes. Sign-in tokens expire after 30 days. Our API limits repeated tries and keeps sign-in codes, tokens, and email addresses out of its logs. No system is perfectly secure; tell us about concerns at [TODO(owner): security contact email].

## 12. Children

Know Cultures on Bridges is for players aged 13 and over. The sign-in screen and the terms say that the game is for players aged 13 and over. Guest play collects no personal data. We do not knowingly collect personal data from children under 13. If you think a child under 13 has made an account, contact [TODO(owner): privacy contact email] and we will delete it.

[TODO(owner): legal review - confirm the approach for countries where the age of digital consent is above 13 (up to 16 in some EU countries). Sign-in uses contract, not consent, as its legal basis; diagnostics use consent.]

## 13. Changes to this policy

We update this policy when the game changes how it uses data. The date at the top shows the latest version. We tell you about important changes in the app before they apply.

## 14. Contact

[TODO(owner): legal name] · [TODO(owner): postal address] · [TODO(owner): privacy contact email]
