# Asset register

Every font, image, illustration, sound and music file in the app has one row here, with its source, licence and proof. Do not ship an asset that has no row. Owner: UI developer. Checked with the `asset-licensing` skill before release.

## Fonts

| Asset | Files | Source | Licence | Proof | Used for |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Fredoka (500, 600, 700, Latin subset) | `frontend/public/fonts/fredoka-latin-{500,600,700}-normal.woff2` | Google Fonts, via the `@fontsource/fredoka` 5.3.0 package (WOFF2 files copied, no runtime package) | SIL Open Font License 1.1 | `frontend/public/fonts/LICENSE-Fredoka.txt`; package metadata `OFL-1.1`; copyright "The Fredoka Project Authors" | Display face: headings, buttons, stars |
| Atkinson Hyperlegible (400, 700, Latin subset) | `frontend/public/fonts/atkinson-hyperlegible-latin-{400,700}-normal.woff2` | Braille Institute of America, via the `@fontsource/atkinson-hyperlegible` 5.3.0 package (WOFF2 files copied) | SIL Open Font License 1.1 | `frontend/public/fonts/LICENSE-AtkinsonHyperlegible.txt`; package metadata `OFL-1.1` | Text face: body text, puzzle text |

OFL conditions that apply: keep the copyright and licence text with the fonts (done), do not sell the font files alone, and do not use the reserved font names for a modified version. We make no changes to the fonts. Embedding in an app is allowed.

## Illustration and effects

| Asset | Source | Licence | Proof |
| :--- | :--- | :--- | :--- |
| UI icons (`Icon.jsx` paths) | Drawn by the team for this project | Project licence (team-made) | Source code in `frontend/src/components/ui/Icon.jsx` |
| Star shape (`Stars.jsx`) | Drawn by the team | Project licence (team-made) | Source code |

World art, character and bridges are added by stories S-17 to S-20 and get rows here when they land.

## Audio

All audio is made by code in the project (`frontend/tools/audio/`): synthesis only, no samples, no recordings, no third-party music, no AI-generated audio. So the team owns it and there is nothing to attribute. The same source always gives the same files (checked with file hashes). Build with `cd frontend/tools/audio && npm install && npm run build`. Loudness follows ITU-R BS.1770 K-weighting (ungated): music -23 LUFS, effects -16 to -24 LUFS, peaks under -1 dBFS. Sizes and levels are checked by `frontend/src/assets/audio/audio-manifest.test.js`.

| Asset | File | Source | Licence | Proof |
| :--- | :--- | :--- | :--- | :--- |
| Music loop, world 1 (dawn, D major pentatonic, 32 s) | `frontend/src/assets/audio/music-w1.mp3` | Composed and synthesised by the team (`music.mjs`, function `world1`) | Project licence (team-made) | Generator source in the repository; manifest entry with loudness and size |
| Music loop, world 2 (golden afternoon, waltz, 22.5 s) | `music-w2.mp3` | Team-made (`world2`) | Project licence (team-made) | Same |
| Music loop, world 3 (sunset, thumb piano, 28.8 s) | `music-w3.mp3` | Team-made (`world3`) | Project licence (team-made) | Same |
| Music loop, world 4 (blue hour and snow, 34.3 s) | `music-w4.mp3` | Team-made (`world4`) | Project licence (team-made) | Same |
| Music loop, world 5 (monsoon night, 33.3 s) | `music-w5.mp3` | Team-made (`world5`) | Project licence (team-made) | Same |
| Sound effects sprite: button, select, correct, wrong, hint, step, sting, star, unlock (10.4 s) | `sfx.mp3` | Team-made (`sfx.mjs`) | Project licence (team-made) | Same; offsets in `audio-manifest.json` |

Build tool licence: `lamejs` 1.2.1 (LGPL-3.0) encodes the MP3 files at build time. It is a dev tool in `frontend/tools/audio/package.json`, it is not part of the app bundle, and the encoded audio is not a derivative of the library. Region-inspired scales (pentatonic, Dorian, Hijaz) are abstract; no existing tune is copied.

Review status: the sounds are checked by numbers (loudness, peaks, loop seams, silence between effects, decoding in Chromium) but a person has not listened to them yet. The user should listen with `frontend/tools/audio/preview.html` before release. A better recording can replace any file if it keeps the same name, the manifest fields and the loudness targets.
