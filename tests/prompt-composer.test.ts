// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { usePromptComposer } from "@/features/chat/hooks/use-prompt-composer";
import { createImageAttachments } from "@/features/chat/lib/image-attachments";

vi.mock("@/features/chat/lib/image-attachments", () => ({
  createImageAttachments: vi.fn(),
}));

test("image processing failure releases the composer and keeps the prompt", async () => {
  const conversion =
    Promise.withResolvers<Awaited<ReturnType<typeof createImageAttachments>>>();
  vi.mocked(createImageAttachments).mockReturnValueOnce(conversion.promise);
  const { result, unmount } = renderHook(() => usePromptComposer("upload"));
  act(() => result.current.setMessage("Use this layout"));
  let upload: Promise<void>;
  act(() => {
    upload = result.current.addImages([new File([], "layout.png")]);
  });
  expect(result.current.isProcessing).toBe(true);
  await act(async () => {
    conversion.reject(new Error("Conversion failed"));
    await expect(upload).rejects.toThrow("Conversion failed");
  });
  expect(result.current.isProcessing).toBe(false);
  expect(result.current.message).toBe("Use this layout");
  expect(result.current.attachments).toEqual([]);
  unmount();
});
