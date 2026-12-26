import type { V0StreamResult } from "v0";
import { expect, test, vi } from "vitest";
import {
  importChat,
  restoreMessage,
  stopMessage,
  updateFiles,
} from "@/features/chat/lib/chat-api";
import { API_ERROR_CODES } from "@/lib/api-error-codes";
import { getStreamChatId, openV0Stream } from "@/server/v0/stream";

vi.mock("server-only", () => ({}));

test("imports a component, updates its code, stops generation and restores a version", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ chatId: "demo/1" }))
    .mockResolvedValueOnce(Response.json({ messages: [] }))
    .mockResolvedValueOnce(Response.json({}))
    .mockResolvedValueOnce(Response.json({ messages: [{ id: "original" }] }));
  vi.stubGlobal("fetch", request);
  const files = [{ name: "page.tsx", content: "export default () => null" }];
  const chat = await importChat({ kind: "files", files });
  const edits = [
    { path: "page.tsx", content: "export default () => <main />" },
  ];
  await updateFiles(chat, edits);
  await stopMessage(chat, "draft/2");
  await expect(restoreMessage(chat, "original")).resolves.toEqual({
    messages: [{ id: "original" }],
  });
  expect(request.mock.calls).toEqual([
    [
      "/api/chats/import/files",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ files }),
      }),
    ],
    [
      "/api/chats/demo%2F1/files",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ files: edits }),
      }),
    ],
    [
      "/api/chats/demo%2F1/messages/draft%2F2/stop",
      expect.objectContaining({ method: "POST" }),
    ],
    [
      "/api/chats/demo%2F1/restore",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ messageId: "original" }),
      }),
    ],
  ]);
});

function streamResult(updates: unknown[], close = vi.fn()) {
  async function* stream() {
    try {
      yield* updates;
    } finally {
      close();
    }
  }
  return { stream: stream() } as unknown as V0StreamResult;
}

test("skips preliminary updates and closes the iterator when a message identifies the chat", async () => {
  const close = vi.fn();
  const result = streamResult(
    [{}, { message: { chatId: "generated" } }, { chat: { id: "later" } }],
    close,
  );
  const { first } = await openV0Stream(async () => result, {
    until: (update) => Boolean(getStreamChatId(update)),
  });
  expect(getStreamChatId(first)).toBe("generated");
  expect(close).toHaveBeenCalledOnce();
});

test("an empty generation stream fails rather than creating a blank chat", async () => {
  await expect(
    openV0Stream(async () => streamResult([])),
  ).rejects.toMatchObject({
    status: 502,
    message: "v0 stream failed",
  });
});

test("preserves a rate limit reported before the stream ends", async () => {
  const pending = openV0Stream(async ({ onSseError }) => {
    onSseError(new Error("SSE failed: 429"));
    return streamResult([]);
  });
  await expect(pending).rejects.toMatchObject({
    status: 429,
    code: API_ERROR_CODES.rateLimited,
  });
});
