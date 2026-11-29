# Legal pages

| File | What |
| :--- | :--- |
| [privacy-policy.md](privacy-policy.md) | Privacy Policy |
| [terms.md](terms.md) | Terms of Use |
| [age-notice.md](age-notice.md) | 13+ age notice and where the app shows it |

All three are drafts for legal review. Facts come from the code and `docs/delivery/architecture.md`; when the code changes what data the game uses, change the Privacy Policy in the same pull request.

## Release check

Every open fact is marked `TODO(owner)`. The release check fails while any marker remains:

```sh
npm run legal:check
```

## Owner facts (filled 2026-11-28)

| Fact | Value |
| :--- | :--- |
| Operator | Younes Abaroudi (private person) |
| Address | Silverado Drive, Houston, TX 77077, USA |
| Contact (privacy, security, general) | younesabaroudi.inpt@gmail.com |
| Email provider | Resend, Inc., USA |
| Transfers | EU-US Data Privacy Framework where certified, otherwise Standard Contractual Clauses |
| Inactive accounts | Not deleted automatically |
| Content licence | Personal, non-commercial learning licence |
| Credits | Asset register (`docs/assets-register.md`) |
| End-of-service notice | 30 days |
| Governing law | Texas, USA; consumers keep their mandatory local law |

## Open items for a legal review (not in the public text)

1. Liability clause for the countries where the game is offered (terms).
2. Age of digital consent above 13 in some EU countries (privacy policy, age notice). Sign-in uses contract as its legal basis; diagnostics use consent.
3. Log retention of Vercel and Render, and the backup period of the database plan, for the chosen plans.
4. Add the web address of the game when a domain exists.
5. Add a house number to the address if a full postal address is required.
