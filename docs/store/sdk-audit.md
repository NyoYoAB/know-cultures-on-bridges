# Dependency and SDK audit (draft)

Scope: every package that ships inside the app (npm dependencies and the native libraries that Capacitor adds). Build and test tools do not ship and are out of scope. Direct dependencies are listed. Check the full tree with `npm ls --omit=dev` in `frontend/`.

Expected result: no dependency sends data to a third party. The app talks only to its own API (`VITE_API_URL`), and only for sign-in, sync and opt-in diagnostics.

## Runtime dependencies

| Package | Use | Network access | Data sent | Licence | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `react`, `react-dom` | UI | None | None | MIT | |
| `react-router-dom` | Routing | None | None | MIT | |
| `pixi.js` | 2.5D scene | None | None | MIT | Needs the `pixi.js/unsafe-eval` import under the strict CSP |
| `howler` | Music and sound effects | None for local files | None | MIT | Audio files ship in the app |
| `idb-keyval` | Local storage of progress | None | None | Apache-2.0 | Data stays on the device |
| `vite-plugin-pwa`, `workbox-window` | Offline cache | None | None | MIT | Caches app files, never API responses |
| `@capacitor/core` | Native bridge | None | None | MIT | |
| `@capacitor/android`, `@capacitor/ios` | Native shells | None | None | MIT | Add AndroidX and system libraries only |
| `@capacitor/haptics` | Vibration on a right answer | None | None | MIT | |
| `@capacitor-community/text-to-speech` | Spoken sentences on Android | None | None | MIT | Uses the on-device engine. Check that the device engine does not send text off the device (device setting, not app code). |
| `@capacitor/app`, `@capacitor/browser` | Sign-in return link and system browser (S-36) | The system browser opens the sign-in page | The sign-in request goes to the API, then to Google or Apple | MIT | Added by the React developer (S-36) |
| `@capacitor/filesystem`, `@capacitor/share` | Save the data export to the app cache and open the share sheet (S-37) | None | None. The file goes where the player chooses in the share sheet. | MIT | Added in PR #89. Check the permissions with `cap sync` after it merges. |

## Checked and absent

| Kind | Present |
| :--- | :--- |
| Analytics or crash SDK (Firebase, Google Analytics, Sentry, Crashlytics) | No |
| Advertising SDK or advertising ID | No |
| Social SDK (Facebook, others) | No |
| Payment SDK | No |
| Push notification service | No |
| Remote fonts or CDN scripts | No (strict CSP allows `'self'` only) |

## Permissions

| Platform | Permission | Reason |
| :--- | :--- | :--- |
| Android | `INTERNET` (added by Capacitor) | Reach the API |
| Android | Vibrate (only if the haptics plugin adds it) | Haptics |
| Android | Storage permissions: expected none, because the app writes only to its cache | Data export. Not checked yet: confirm in the merged manifest after `cap sync`. |
| iOS | None that needs a usage text | No camera, microphone, location, photos or contacts |

## How to repeat this audit

1. In `frontend/`, run `npm ls --omit=dev` and `npx cap ls`.
2. Search the source for `fetch(`, `XMLHttpRequest`, `WebSocket` and `sendBeacon`. Every hit must go to the own API.
3. Open the built app with the browser network panel. Only the own origin and the API may appear.
4. Check the final AndroidManifest and Info.plist for permissions.
5. Update the tables above and the claims register (C10, C12).
