import { defineConfig, devices } from "@playwright/test";

// E2E tests run against a production build (next build && next start) on port 3000.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "tablet", use: { ...devices["Desktop Chrome"], viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: "mobile", use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 }, hasTouch: true } },
    // Opt-in: E2E_EDGE=1 also runs the suite in the installed Microsoft Edge (no download). Firefox/Safari: Phase 6.
    ...(process.env.E2E_EDGE
      ? [
          { name: "edge-desktop", use: { ...devices["Desktop Edge"], channel: "msedge", viewport: { width: 1440, height: 900 } } },
          { name: "edge-mobile", use: { ...devices["Desktop Edge"], channel: "msedge", viewport: { width: 375, height: 812 }, hasTouch: true } },
        ]
      : []),
  ],
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: false,
    timeout: 240_000,
  },
});
