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

## Open facts for the owner

| # | Fact | Pages |
| :--- | :--- | :--- |
| L1 | Legal name and postal address of the operator (person or company) | all |
| L2 | Privacy and security contact email; general contact email | all |
| L3 | Web address of the game | privacy policy |
| L4 | Email provider for sign-in codes (planned: Resend) and its location | privacy policy |
| L5 | Transfer mechanism for the US providers (Data Privacy Framework or SCCs, from each provider's DPA) | privacy policy |
| L6 | Log retention of Vercel and Render, backup period of the database plan | privacy policy |
| L7 | Delete accounts with no sign-in for 24 months: yes or no | privacy policy |
| L8 | Lead data protection authority, if any | privacy policy |
| L9 | Licence of the game content to players | terms |
| L10 | Where players see the credits list | terms |
| L11 | Notice period before the online service ends | terms |
| L12 | Governing law and courts | terms |
| L13 | Legal review: liability clause, age of digital consent above 13 | terms, privacy policy, age notice |
