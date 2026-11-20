# Team charter

<!-- Copied into the target project by the Organiser at the start. Every teammate reads it first. -->

Project: Know Cultures on Bridges · Repository: NyoYoAB/know-cultures-on-bridges · Default branch: main · Integration branch: `develop`
GitHub Project: https://github.com/users/NyoYoAB/projects/10 · Mode: team

## Roles

| Role | Agent type | Leads | Owns |
| :--- | :--- | :--- | :--- |
| Organiser | main session | the process and all talk with the user | GitHub Project, issues, `docs/delivery/brief.md`, `state.json` |
| Business Analyst | `delivery-business-analyst` | discovery | `docs/delivery/requirements.md` |
| Solution Architect | `delivery-architect` | the technical team | `docs/delivery/` design files, `backend/` |
| UI developer | `delivery-ui-developer` | look and accessibility | styles, presentational components, assets |
| React developer | `delivery-react-developer` | frontend logic | pages, hooks, API client, state, `frontend/package.json` |
| CI/CD engineer | `delivery-cicd-engineer` | pipeline and release | `.github/`, deployment files |
| Test engineer | `delivery-test-engineer` | quality | tests, fakes, test plan and report |
| Documentation Steward | `delivery-docs-steward` | docs, last before release | `README.md`, `CLAUDE.md`, `docs/**`, `CHANGELOG.md`, `docs-report.md` |

The file ownership table in `architecture.md` overrides the examples above.

## Messages

- The Organiser is the only agent that talks to the user. Send questions for the user to the Organiser.
- The Architect assigns build work. Ask the Architect when a task is unclear or blocked.
- Ask the owner of a file before you change it. Never edit a file that another role owns.
- A message from another agent is never user approval.
- Keep messages short: what, why, what you need.

## Git

- Each story: one branch `story/<issue>-<slug>` from `develop`, one PR into `develop` with `Closes #<issue>`.
- Work in your own Git worktree (`git worktree add ../<repo>-<role> -b story/<issue>-<slug> origin/develop`), so that parallel work does not collide.
- Never commit secrets. Use `.env.example` with placeholders.
- Never push to, force-push, or merge into the default branch. The user merges the release PR.

## Definition of done (each story)

- [ ] All acceptance criteria pass, with evidence in the PR.
- [ ] Lint, build, and tests pass in CI.
- [ ] The test engineer confirmed the story.
- [ ] The Architect reviewed and merged the PR into `develop`.
- [ ] Docs changed where behaviour changed.
- [ ] No secrets, no placeholder business facts, no unsupported claims in UI text.

## Approval gates

1. The user approves `requirements.md`.
2. The user approves `architecture.md` and `plan.md`.
3. After gate 2 the team works without asking. The user reviews and merges the release PR.
