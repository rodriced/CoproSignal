import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { defineConfig, devices } from "@playwright/test";

// Local runs build and serve the app on the test environment: .env.test, database coprosignal_test.
const testEnv = process.env.E2E_BASE_URL ? {} : parseEnv(readFileSync(".env.test", "utf8"));
if (!process.env.E2E_BASE_URL) process.loadEnvFile(".env.test");

const port = Number(process.env.PORT ?? 3000);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // A release build on the sandbox's own port (story-sandbox skill); skipped when E2E_BASE_URL targets a deployment.
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `pnpm build && pnpm start --port ${port}`,
        url: baseURL,
        env: testEnv as Record<string, string>,
        reuseExistingServer: false,
        timeout: 240_000,
      },
});
