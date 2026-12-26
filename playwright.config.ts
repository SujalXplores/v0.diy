import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3219";

export default defineConfig({
  testDir: "./e2e",
  timeout: 90000,
  use: { baseURL },
  webServer: {
    command: "pnpm dev --hostname 127.0.0.1 --port 3219",
    url: `${baseURL}/ping`,
    env: {
      AUTH_SECRET: "local-playwright-only-not-for-production",
      POSTGRES_URL: "postgres://localhost:1/playwright",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
