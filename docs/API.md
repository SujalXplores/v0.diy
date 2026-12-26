# v0.diy HTTP reference

These are the web app's same-origin routes, not the hosted [v0 Platform API](https://v0.app/docs/api/v2). Paths are relative to your app origin. The interface follows the checked-out version of v0.diy.

## Browser routes

Start a prompt at `/`. Use `/register` or `/login` to sign in, `/chats` to search conversations, `/chats/:chatId` to open the workspace, and `/projects` to browse previews. `/ping` returns plain text `pong`.

## Requests and responses

Sign in through the app. The browser sends the session cookie on same-origin requests. Connect a v0 key in the account menu for generation. Chat-specific routes require ownership. Use `Content-Type: application/json` for JSON bodies. A dash means no body or query is needed. `?` after a field name means optional.

Chat and message IDs contain 1–128 letters, digits, underscores, or hyphens. Replace `:chatId` and `:messageId` with actual IDs. Responses are JSON with status 200 unless noted. **SSE** means a server-sent event stream, not a single JSON document. Check the HTTP status before reading the stream.

### Account

| Method and path | Input | Result |
| --- | --- | --- |
| `GET /api/auth/*` | Auth.js action, e.g. `session` | Auth.js response, e.g. the current session |
| `POST /api/auth/*` | Auth.js action and form data, managed by the sign-in UI | Auth.js response or redirect |
| `GET /api/user/v0-key` | — | `{ hasKey, lastUpdatedAt }`; timestamp is nullable, no key value |
| `PUT /api/user/v0-key` | `{ apiKey }`, a nonempty string | `{ success: true }` after validation and storage |
| `DELETE /api/user/v0-key` | — | `{ success: true }` |
| `GET /api/user/credits` | — | `{ plan, balance, cycleEndsAt, usedThisWeek }`; fields can be null. Balance contains `remaining` and `total`. |

### Chats and imports

| Method and path | Input | Result |
| --- | --- | --- |
| `GET /api/chats` | — | `{ chats: [...] }`; signed-out visitors get `{ "chats": [] }` |
| `POST /api/chats` | [Prompt](#prompt) | SSE for a new private chat, including the chat ID |
| `GET /api/chats/:chatId` | — | Chat object |
| `PATCH /api/chats/:chatId` | At least one of `title` (1–200 characters) or `privacy` | Updated chat |
| `DELETE /api/chats/:chatId` | — | `{ chatId }` |
| `POST /api/chats/:chatId/duplicate` | `{}` or `{ title }` | 201, new chat |
| `POST /api/chats/:chatId/migrate` | — | 201, `{ chatId }` of the migrated legacy chat; 409 for a current chat |
| `POST /api/chats/import/repo` | `{ url, branch? }`, HTTPS repository URL | 201, `{ chatId }` |
| `POST /api/chats/import/zip` | `{ url, title? }`, HTTPS or data URL | 201, `{ chatId }` |
| `POST /api/chats/import/files` | `{ files: [{ name, content, encoding? }] }`, 1–500 files | 201, `{ chatId }` |

Privacy values: `private`, `public`, `team`, `team-edit`, `unlisted`. Import and edit operations accept `utf8` or `base64` encoding. File names and paths are limited to 500 characters, contents to 2,000,000 characters per file.

### Prompt

Only `message` is required. Use 1–30,000 characters after trimming. Include up to five attachments with HTTPS or data URLs (1,500,000 characters each, 3,500,000 total). When specifying a model, supply both fields shown below. Model IDs: `v0-mini`, `v0-pro`, `v0-max`, `v0-max-fast`.

```json
{
  "message": "Build a keyboard-accessible tab bar",
  "modelConfiguration": { "modelId": "v0-pro", "imageGenerations": false },
  "attachments": []
}
```

### Messages and tasks

| Method and path | Input | Result |
| --- | --- | --- |
| `GET /api/chats/:chatId/messages` | Query `limit` (1–100, default 50), optional `cursor` | Message page with `messages` and pagination metadata |
| `POST /api/chats/:chatId/messages` | [Prompt](#prompt) | SSE for a follow-up |
| `POST /api/chats/:chatId/messages/:messageId/stop` | — | `{ messageId }` |
| `POST /api/chats/:chatId/resume` | — | SSE or 204 with no body when there is nothing to resume |
| `POST /api/chats/:chatId/resolve` | `{ task, modelConfiguration? }`; respond to the pending task using its type-specific fields | SSE continuing generation |
| `POST /api/chats/:chatId/restore` | `{ messageId }` | `{ messages: [...] }` after restoring a version |
| `GET /api/chats/:chatId/connect-status` | Required query `requestId` (1–200 characters) | `{ status, message? }`; status is `pending`, `ready`, or `error` |

Supported `task.type` values: `answered-questions`, `plan-exit-response`, `confirmed-steps`, `confirmed-permissions`, `vercel-connect-setup`, and `vercel-connect-authorization`. See the [task UI](../src/features/chat/components/pending-task.tsx) for the payloads sent in response to each prompt.

### Files and deployment

| Method and path | Input | Result |
| --- | --- | --- |
| `GET /api/chats/:chatId/files` | — | v0 files snapshot |
| `PATCH /api/chats/:chatId/files` | `{ files: [{ path, content, encoding? }] }`, 1–100 edits; `null` content deletes a file | `{ messages: [...] }` |
| `GET /api/chats/:chatId/download` | — | ZIP file attachment |
| `GET /api/chats/:chatId/preview-url` | — | `{ preview }` for the preview frame |
| `POST /api/chats/:chatId/project` | — | 201, `{ vercelProjectId }` |
| `POST /api/chats/:chatId/deploy` | — | `{ deploymentId, vercelProjectId }` |

## Errors

Application routes return `{ error, message, code? }` on failure. Common statuses include 400 (invalid input), 401 (sign-in required), 403 (access denied), 409 (conflicting state), 428 (v0 key required or invalid), 429 (rate limit), and 502 (upstream failure). For example, an invalid message page limit returns 400:

```json
{
  "error": "limit must be between 1 and 100",
  "message": "limit must be between 1 and 100"
}
```

[Request schemas](../src/server/chats/schemas.ts) · [Route handlers](../src/app/api) · [Back to the README](../README.md)