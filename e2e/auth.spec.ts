import { expect, test } from "@playwright/test";

test("visitors can switch between sign-in and registration", async ({
  page,
}) => {
  await page.goto("/login");
  const password = page.locator('input[name="password"]:visible');
  await expect(password).toHaveAttribute("autocomplete", "current-password");
  await page.locator('a[href="/register"]').click();
  await expect(page).toHaveURL(/\/register$/);
  await expect(password).toHaveAttribute("autocomplete", "new-password");
  await page.locator('a[href="/login"]').click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(password).toHaveAttribute("autocomplete", "current-password");
});
