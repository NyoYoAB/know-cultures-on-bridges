# Store listings (S-42)

Draft listings for the Google Play and Apple App Store. Nothing here is submitted. The user owns both developer accounts and makes the final choices.

| File | Content | Status |
| :--- | :--- | :--- |
| [listing.md](listing.md) | Title, subtitle, short and long text, keywords | Draft |
| [claims-register.md](claims-register.md) | Every claim in the listing, with its evidence | Draft |
| [privacy-labels.md](privacy-labels.md) | Apple privacy labels and Google Data safety answers | Draft |
| [age-rating.md](age-rating.md) | Age rating answers for both stores | Draft |
| [sdk-audit.md](sdk-audit.md) | Every native and npm dependency and the data it sends | Draft |
| [screenshots.md](screenshots.md) | Required sizes and the shot list | Waiting for the UI developer |

## Rules for this folder

- Placeholders for the legal identity look like `[OWNER TO CONFIRM: ...]`. None may ship. Search with `grep -rn "OWNER TO CONFIRM" docs/store`.
- Every claim in the listing has a row in the claims register. A claim with no evidence is removed.
- No text says who or what wrote the content. The listing does not say "hand-written" or "written by humans".
- No price, no purchase button, no ads, and no privacy claim beyond what the register proves.
