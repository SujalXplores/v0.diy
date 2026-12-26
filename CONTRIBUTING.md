# Contributing to v0.diy

Bug reports, fixes and features are all welcome. This guide covers local setup and what a pull request needs.

## Before you start

- For a bug, open an issue with steps to reproduce, what you expected and what happened.
- For a new feature or a large change, open an issue first so we can agree on the approach before you write code.
- Small fixes (typos, docs, obvious bugs) can go straight to a pull request.

## Local setup

You need Node.js 22+, pnpm 10+, a PostgreSQL database and a [v0 API key](https://v0.app/chat/settings/keys).

```bash
git clone https://github.com/SujalXplores/v0.diy.git
cd v0.diy
pnpm install
cp .env.example .env.local   # fill in POSTGRES_URL and AUTH_SECRET
pnpm db:migrate
pnpm dev
```

Open http://localhost:3000, create an account and add your v0 API key from the account menu. The README lists every environment variable.

## Making changes

1. Fork the repo and create a branch from `main`.
2. Make your change. If it touches the database schema, run `pnpm db:generate` and commit the new migration.
3. Run `pnpm validate` for Biome, TypeScript, React Doctor and Vitest. For UI flows, also run [the browser suite](README.md#testing).
4. Open a pull request against `main`.

Useful scripts:

| Script | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm check:fix` | Format and lint with Biome, applying safe fixes |
| `pnpm typecheck` | Generate route types and run `tsc` |
| `pnpm db:studio` | Browse the database with Drizzle Studio |

## Testing policy

Add automated tests in the same pull request as new functionality or changed behavior. Include the expected result and a relevant failure or boundary case. For bug fixes, reproduce the failure with a regression test before fixing it. Explain any untestable behavior and manual checks in the PR.

Use `tests/*.test.ts` for logic and integrations, `tests/*.test.tsx` for DOM interactions and `e2e/*.spec.ts` for browser journeys. Use synthetic fixtures at external boundaries. Never require a real account, paid generation or production data. Run `pnpm test:coverage` to inspect missed branches. Resolve warnings and failed checks before merging.

## Releases

Record user-visible changes under [Unreleased](CHANGELOG.md#unreleased). Explain migration steps, environment changes and compatibility impact for self-hosters. Use semantic versions: major for incompatible changes, minor for compatible features and patch for compatible fixes.

Before publishing, verify CI on the release commit, review the coverage report and confirm database migrations on a disposable instance. Set the package version, move Unreleased entries into a dated version section and leave a new Unreleased heading. Tag the verified revision as `vX.Y.Z` and publish the matching notes on GitHub, including any assigned advisory IDs for disclosed fixes. Do not publish private reports.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): summary`, for example `fix(chat): keep scroll position after streaming`. Common types are `feat`, `fix`, `docs`, `refactor` and `chore`.

## Pull requests

- Keep each pull request to one change.
- Explain what changed and why. Link the issue if there is one.
- Add a screenshot or short recording for UI changes.
- Make sure `pnpm validate` passes.

## Security

Follow the [private reporting process](SECURITY.md). Do not open a public issue for a security problem.

## Code of conduct

This project follows the [Code of Conduct](CODE_OF_CONDUCT.md). By taking part you agree to follow it.

## License

Contributions are released under the [MIT License](LICENSE).
