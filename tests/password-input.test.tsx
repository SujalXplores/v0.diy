// @vitest-environment jsdom
import { fireEvent, render } from "@testing-library/react";
import { expect, test } from "vitest";
import { PasswordInput } from "@/features/auth/components/password-input";

test("revealing and hiding a password preserves its value and accessible state", () => {
  const view = render(
    <PasswordInput aria-label="Password" defaultValue="example" />,
  );
  const input = view.getByLabelText("Password") as HTMLInputElement;
  expect(input.type).toBe("password");
  fireEvent.click(
    view.getByRole("button", { name: "Show password", pressed: false }),
  );
  expect(input.type).toBe("text");
  fireEvent.click(
    view.getByRole("button", { name: "Hide password", pressed: true }),
  );
  expect(input.type).toBe("password");
  expect(input.value).toBe("example");
});
