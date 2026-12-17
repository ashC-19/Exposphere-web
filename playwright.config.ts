import { defineConfig, devices } from "@playwright/test";

// E2E tests run against a production build (next build && next start) on port 3000.
// The build reads Our Work from the E2E backend (E2E_API_BASE_URL, default 8081, as in the admin app). Before the
// build, e2e/content-setup.mts creates three test projects, a draft and 28 gallery images there (needs the admin app's git-ignored
// .env.e2e.local); the global teardown deletes them. Online enquiries stay off in this build.
const api = process.env.E2E_API_BASE_URL ?? "http://localhost:8081";

export default defineConfig({
  globalTeardown: "./e2e/content-teardown.ts",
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
    // The data cache in .next/cache outlives builds (published changes appear within 5 minutes, Q-5.4-2); the test
    // build starts without it so it reads the test content just created.
    command: "node e2e/content-setup.mts setup && node -e \"require('fs').rmSync('.next/cache/fetch-cache',{recursive:true,force:true})\" && npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: false,
    timeout: 240_000,
    env: { NEXT_PUBLIC_API_BASE_URL: api, NEXT_PUBLIC_ENQUIRIES_ENABLED: "false", E2E_API_BASE_URL: api },
  },
});
