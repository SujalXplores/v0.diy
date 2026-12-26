# Changelog

This log tracks notable changes for contributors and self-hosters. See the [release process](CONTRIBUTING.md#releases).

## Unreleased

## 1.0.0 - 2026-12-26

First tagged release of v0.diy. You host the workspace and PostgreSQL database; the v0 Platform API runs generation and stores chat content.

### Workspace

- Start a private chat from a prompt or import a GitHub repository, ZIP, or local files. Follow generation as it streams and resume interrupted work.
- Edit files alongside a live preview, restore an earlier version, download a ZIP, or deploy to Vercel.
- Connect a personal v0 API key in the account menu and check remaining credits. Generation uses your v0 account.

### Install or upgrade

1. Use Node.js 22+, pnpm 10.34.10 and PostgreSQL. Check out `v1.0.0` and run `pnpm install --frozen-lockfile`.
2. For a new installation, copy `.env.example` to `.env.local` and set `POSTGRES_URL` and `AUTH_SECRET`. For an existing checkout, back up the database and retain the existing `AUTH_SECRET` so saved keys remain readable.
3. For production, point a separate site at the deployment and set `PREVIEW_ORIGIN` to its origin. Run `pnpm build` (applies pending database migrations), then `pnpm start`. For development, run `pnpm db:migrate` and `pnpm dev` instead.
4. Sign in and check the workspace. Legacy v1 chats can be migrated individually from the chat list. The original conversation remains on v0.app.

See the [setup guide](https://github.com/SujalXplores/v0.diy/blob/v1.0.0/README.md#quick-start) and [HTTP reference](https://github.com/SujalXplores/v0.diy/blob/v1.0.0/docs/API.md).

### Verification and limitations

- 19 Vitest tests passed, including stream errors, draft recovery and failed image conversion. The full-source report measured 5.39% statement and 4.15% branch coverage. Run `pnpm test:coverage` to reproduce it.
- Three Chromium tests passed for the saved-prompt notice, password visibility and sign-in/registration navigation. Run `pnpm exec playwright install chromium` once, then `pnpm test:e2e`.
- All six migrations applied on a fresh PostgreSQL 17 instance. Running `pnpm build` again on that database compiled the production app without duplicating migration records.

These checks use synthetic responses and do not validate live generation, paid API usage, or a real Vercel deployment. Verify those integrations in your own staging environment before upgrading production.