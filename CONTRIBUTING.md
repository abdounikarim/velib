# Contributing

Thank you for helping. This page says how the project works; the README says how to run it.

## Ground rules

- Code, comments, commit messages, branches and pull requests are in English. The app's own texts
  are in its five languages (`src/app/i18n/`), French first.
- One topic per pull request, small enough to review in about fifteen minutes.
- Every change keeps the checks green: formatting, lint, types, build, size budget, unit,
  component and end-to-end tests. Never skip or turn off a test to get there.
- The app needs no API key. Do not commit secrets: the CI and Vercel hold the few there are.

## Branches and pull requests

- `dev` is the integration branch and the pre-production site: open every pull request against it.
- Name your branch after its topic, for instance `fix/station-panel-closing`.
- The repository merges with **Rebase and merge** only, so each commit lands on `dev` as written:
  keep the history clean, one commit per step where you can.
- `production` only moves with a version tag (README, Release to production).

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `perf:`, `docs:`,
`refactor:`, `style:`, `test:`, `build:`, `ci:`, `chore:`. The release notes and `CHANGELOG.md` are
written from them (`cliff.toml`), so say what changes for users, in plain words:

```text
feat: show the other JCDecaux bike-share cities, with a city menu
```

## Before you push

```sh
pnpm format:check && pnpm lint && pnpm typecheck
pnpm build && pnpm size
pnpm test:unit
pnpm test:e2e            # needs `pnpm exec playwright install` once
```

The pre-commit hook formats and lints the staged files.

## Decisions

Choices that shape the project are written down in `docs/decisions/`, one file each, numbered.
Add one when you make such a choice, or when you change one: say what the problem was, the
options, what was chosen and why.

## Accessibility

The app aims at WCAG 2.2 AA (`docs/accessibility.md`). The end-to-end tests run axe on each screen,
in the light and dark themes; check new screens with the keyboard too.
