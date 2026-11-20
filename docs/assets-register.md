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
| App icon: `frontend/public/icons/icon-source.svg` and the PNGs `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (stone bridge, sun and traveller) | Drawn by the team as SVG, PNGs rendered from it in a browser | Project licence (team-made, no third-party parts, no AI-generated image, no real logo or landmark) | The SVG source in the same folder; the PNGs are made from it |
| Store and native app graphics in `frontend/resources/`: `icon-only.png`, `icon-background.png`, `icon-foreground.png` (1024 px, adaptive icon parts), `splash.png` and `splash-dark.png` (2732 px), and in `frontend/resources/store/`: `app-store-icon-1024.png`, `play-icon-512.png`, `play-feature-graphic-1024x500.png` | Made by code from `icon-source.svg` with `frontend/tools/store/make-store-assets.mjs` (sharp). No text, so no font is involved | Project licence (team-made, no third-party parts, no AI-generated image, no real logo or landmark) | The generator and the SVG source; `resources/manifest.json` lists sizes and alpha |

World art, character and bridges are added by stories S-17 to S-20 and get rows here when they land.

## Audio

No audio yet. Story S-22 adds the rows (source, licence, proof URL, date checked).
