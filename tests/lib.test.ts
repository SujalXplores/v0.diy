import { expect, test, vi } from "vitest";
import { formatRelativeTime } from "@/lib/format-relative-time";
import { requestJson } from "@/lib/http-client";
import { isV0ModelId, V0_MODELS } from "@/lib/v0-models";

test.each([
  [59, "just now"],
  [60, "1 minute ago"],
  [3599, "59 minutes ago"],
  [3600, "1 hour ago"],
  [172800, "2 days ago"],
] as const)("formats a chat timestamp after %i seconds", (seconds, label) => {
  expect(
    formatRelativeTime(new Date(0).toISOString(), new Date(seconds * 1000)),
  ).toBe(label);
});

test("accepts selectable models but rejects unknown and missing values", () => {
  for (const model of V0_MODELS) {
    expect(isV0ModelId(model.id)).toBe(true);
  }
  expect(isV0ModelId("v0-unknown")).toBe(false);
  expect(isV0ModelId(null)).toBe(false);
});

test.each([
  [
    Response.json({ error: "Unavailable" }, { status: 503 }),
    "Unavailable",
    503,
  ],
  [new Response("Bad gateway", { status: 502 }), "Request failed", 502],
] as const)(
  "preserves HTTP failure details for %s",
  async (response, message, status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
    await expect(requestJson("/api/chats")).rejects.toMatchObject({
      name: "ApiRequestError",
      message,
      status,
    });
  },
);
