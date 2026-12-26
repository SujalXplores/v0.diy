import { expect, test, vi } from "vitest";
import {
  clearPromptDraft,
  loadPromptDraft,
  savePromptDraft,
} from "@/features/chat/lib/prompt-draft-storage";

test("clearing a sent prompt keeps another chat's draft intact", () => {
  const storage = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: storage.get.bind(storage),
    setItem: storage.set.bind(storage),
    removeItem: storage.delete.bind(storage),
  });
  const draft = { message: "Build a dashboard", attachments: [] };
  savePromptDraft("first", draft);
  savePromptDraft("second", { ...draft, message: "Add charts" });
  expect(loadPromptDraft("first")).toEqual(draft);
  clearPromptDraft("first");
  expect(loadPromptDraft("first")).toBeNull();
  expect(loadPromptDraft("second")?.message).toBe("Add charts");
});

test.each(["invalid JSON", "null", '{"message":42,"attachments":[]}'])(
  "ignores a damaged draft: %s",
  (stored) => {
    vi.stubGlobal("sessionStorage", { getItem: () => stored });
    expect(loadPromptDraft("chat")).toBeNull();
  },
);

test("unavailable storage does not interrupt composition", () => {
  vi.stubGlobal("sessionStorage", undefined);
  savePromptDraft("chat", { message: "Draft", attachments: [] });
  expect(loadPromptDraft("chat")).toBeNull();
  clearPromptDraft("chat");
});
