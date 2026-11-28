import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  retries: 1,            // one retry to absorb a slow first poll; report flags flakiness
  timeout: 45000,
  expect: { timeout: 15000 },
  reporter: [
    ["list"],
    ["json", { outputFile: process.env.PLAYWRIGHT_JSON_OUTPUT_FILE || "playwright-report/results.json" }],
  ],
  use: {
    baseURL: process.env.UI_BASE_URL || process.env.BASE_URL || "http://localhost:5173",
    headless: true,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  // NOTE: no webServer — the evaluator starts UI + API before running tests.
});