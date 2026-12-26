<div align="center">

```
██╗   ██╗ ██████╗       ██████╗ ██╗██╗   ██╗
██║   ██║██╔═████╗      ██╔══██╗██║╚██╗ ██╔╝
██║   ██║██║██╔██║█████╗██║  ██║██║ ╚████╔╝
╚██╗ ██╔╝████╔╝██║╚════╝██║  ██║██║  ╚██╔╝
 ╚████╔╝ ╚██████╔╝      ██████╔╝██║   ██║
  ╚═══╝   ╚═════╝       ╚═════╝ ╚═╝   ╚═╝
```

**A self-hosted workspace for building React apps with [v0](https://v0.app/docs/api/v2).**

[![Stars](https://img.shields.io/github/stars/SujalXplores/v0.diy?style=flat-square&logo=github&color=262626)](https://github.com/SujalXplores/v0.diy/stargazers)
[![Forks](https://img.shields.io/github/forks/SujalXplores/v0.diy?style=flat-square&color=262626)](https://github.com/SujalXplores/v0.diy/network/members)
[![CI](https://github.com/SujalXplores/v0.diy/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/SujalXplores/v0.diy/actions/workflows/ci.yml)
[![OpenSSF assessment progress](https://www.bestpractices.dev/projects/18729/badge)](https://www.bestpractices.dev/en/projects/18729)
[![MIT license](https://img.shields.io/github/license/SujalXplores/v0.diy?style=flat-square)](LICENSE)

[Open the app](https://v0-diy.vercel.app) · [Quick start](#quick-start) · [Deploy](#deploy-to-vercel) · [Architecture](#how-it-works) · [API](docs/API.md) · [Contribute](CONTRIBUTING.md)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSujalXplores%2Fv0.diy&env=POSTGRES_URL,AUTH_SECRET,PREVIEW_ORIGIN&envLink=https%3A%2F%2Fgithub.com%2FSujalXplores%2Fv0.diy%23environment-variables)

</div>

## Features

- **Start anywhere.** Describe an app, attach a screenshot, or import a GitHub repo, ZIP, or local folder.
- **Follow the generation.** Watch file edits and commands stream into chat. Answer questions, approve plans, and resume after a reload.
- **Edit beside the preview.** Check phone, tablet, and desktop layouts, change files, or restore a previous version.
- **Ship the result.** Download a ZIP or deploy to Vercel. Each user connects their own v0 key and can check their remaining credits.

## Quick start

Use Node.js 22+, pnpm 10 (see `packageManager` in [package.json](package.json)), and PostgreSQL.

```sh
git clone https://github.com/SujalXplores/v0.diy.git
cd v0.diy
pnpm install --frozen-lockfile
cp .env.example .env.local
```

Set `POSTGRES_URL` and `AUTH_SECRET` in `.env.local` before running:

```sh
pnpm db:migrate
pnpm dev
```

Open [localhost:3000](http://localhost:3000), create an account, and add your [v0 API key](https://v0.app/chat/settings/keys) in the account menu. Generation uses your v0 credits.

### Environment variables

| Variable | What to set |
| --- | --- |
| `POSTGRES_URL` | Connection string for your PostgreSQL database. |
| `AUTH_SECRET` | Generate once with `openssl rand -base64 32`. Keep it private and stable: it protects sessions, preview tokens, and stored API keys. |
| `PREVIEW_ORIGIN` | Production only. Use a separate site for generated apps. Local previews use `127.0.0.1`. |
| `APP_ORIGIN` | Optional public app URL when running behind a proxy. |
| `V0_API_URL` | Optional override for the v0 API base URL. |

## Deploy to Vercel

Use the deploy button above and set `POSTGRES_URL`, `AUTH_SECRET`, and `PREVIEW_ORIGIN`. Point both domains at the same deployment. For example, use `https://builder.example.com` for the app and `https://preview.example.net` for previews, not a subdomain of the app's site.

**`pnpm build` runs database migrations.** Use a separate database for preview deployments.

## How it works

```mermaid
flowchart LR
  B[Browser] -- prompt --> A[Next.js route handlers]
  A -- authenticated request --> V[v0 Platform API v2]
  V -- SSE stream --> A -- SSE stream --> B
  B -- iframe --> P[Preview origin]
  P -- signed token --> A
  A --- DB[(PostgreSQL)]
```

You host the Next.js app and PostgreSQL database. The database stores accounts, encrypted API keys, and chat ownership. **Chat content and generation stay on v0.** The [HTTP API](docs/API.md) checks access and streams updates to the browser. Generated apps load on a separate site using a short-lived signed token.

<details>
<summary>Tech stack and project structure</summary>

Next.js App Router · React · TypeScript · Tailwind CSS · Radix UI · Auth.js · Drizzle ORM · AI SDK

```text
src/
├── app/          Pages, layouts, and HTTP routes
├── components/   Shared UI and AI elements
├── features/     Auth, chat, projects, credits, and API keys
├── hooks/        Shared React hooks
├── lib/          Browser and server utilities
└── server/       Database, auth, previews, and v0 integration
```

To trace a chat request, follow the [client](src/features/chat/lib/chat-api.ts) to the [routes](src/app/api/chats) and [stream adapter](src/server/v0/stream.ts).

</details>

## Testing

| Command | Scope |
| --- | --- |
| `pnpm validate` | Biome, TypeScript, React Doctor, and Vitest |
| `pnpm test` | Unit, component, and integration tests with synthetic responses; no database or v0 key required |
| `pnpm test:coverage` | HTML and LCOV reports in `coverage/`, including untested source files |
| `pnpm test:e2e` | Chromium sign-in and registration flows on a temporary server at `127.0.0.1:3219` |

Before running browser tests, stop any dev server in this checkout and install Chromium once with `pnpm exec playwright install chromium`. CI runs both suites and publishes Vitest coverage.

## Contributing

[Report a bug](https://github.com/SujalXplores/v0.diy/issues/new/choose) or read the [contributor guide](CONTRIBUTING.md) before opening a pull request. Report security concerns [privately](SECURITY.md).

[MIT license](LICENSE) · [Changelog](CHANGELOG.md) · [Code of conduct](CODE_OF_CONDUCT.md)

### Contributors

<a href="https://github.com/SujalXplores/v0.diy/graphs/contributors">
	<img src="https://contrib.rocks/image?repo=SujalXplores/v0.diy" alt="Contributors" />
</a>

<details>
<summary>Star history</summary>

[![Star history](https://api.star-history.com/svg?repos=SujalXplores/v0.diy&type=Date)](https://star-history.com/#SujalXplores/v0.diy&Date)

</details>
