import { expect, test } from "@playwright/test";

test("the saved prompt notice only appears for a return to the composer", async ({
  page,
}) => {
  const main = page.getByRole("main");
  const notice = main.getByText("Sign in to start chatting");
  await page.goto("/login?callbackUrl=%2F");
  await expect(notice).toBeVisible();
  await page.goto("/login?callbackUrl=%2Fchats");
  await expect(main.getByText("Welcome back")).toBeVisible();
  await expect(notice).toHaveCount(0);
});

test("toggling password visibility does not submit or clear the form", async ({
  page,
}) => {
  await page.goto("/login");
  const password = page.locator('input[name="password"]');
  const toggle = page.getByRole("button", { name: "Show password" });
  await expect(toggle).toHaveAttribute("type", "button");
  await password.fill("example-only");
  await toggle.click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await expect(password).toHaveAttribute("type", "password");
  await expect(password).toHaveValue("example-only");
  await expect(page).toHaveURL(/\/login$/);
});

test("visitors can switch between sign-in and registration", async ({
  page,
}) => {
  await page.goto("/login");
  const password = page.locator('input[name="password"]:visible');
  await expect(password).toHaveAttribute("autocomplete", "current-password");
  await page.locator('a[href="/register"]:visible').click();
  await expect(page).toHaveURL(/\/register$/);
  await expect(password).toHaveAttribute("autocomplete", "new-password");
  await page.locator('a[href="/login"]:visible').click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(password).toHaveAttribute("autocomplete", "current-password");
});
