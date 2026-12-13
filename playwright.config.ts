import { defineConfig, devices } from "@playwright/test";

const ROTEIA_STUB_URL = "http://127.0.0.1:4010/v1";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 240_000,
  expect: { timeout: 45_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000",
    trace: "on-first-retry",
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
  },
  webServer: [
    {
      command: "node tests/support/roteia-stub.mjs",
      url: `${ROTEIA_STUB_URL}/models`,
      reuseExistingServer: true,
      timeout: 30_000,
    },
    {
      command: "npm run dev",
      url: "http://localhost:3000",
      reuseExistingServer: true,
      timeout: 180_000,
      // Never call the real AI provider from tests.
      env: { ROTEIA_BASE_URL: ROTEIA_STUB_URL },
    },
  ],
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
