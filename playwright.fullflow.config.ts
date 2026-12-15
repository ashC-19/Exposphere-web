import { defineConfig, devices } from "@playwright/test";

/**
 * Phase 3 full flow (3.6): real backend + PostgreSQL + website, online enquiries switched ON.
 * Writes obviously fake enquiries ("E2E Test", example.com) to the DEVELOPMENT database `exposphere` (owner decision).
 * Uses the development server because a production build refuses the switch while the Privacy Policy is a draft.
 * Run: npx playwright test -c playwright.fullflow.config.ts   (needs the backend .env with DB_PASSWORD; port 3000 and 8080 free)
 */
export default defineConfig({
  testDir: "./e2e-fullflow",
  fullyParallel: false,
  workers: 1, // one browser, in order: the steps share the backend's rate limit
  retries: 0,
  reporter: [["list"]],
  timeout: 60_000,
  use: { baseURL: "http://localhost:3000", trace: "retain-on-failure" },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
  webServer: [
    {
      // Fresh backend each run, so its in-memory rate limit starts empty. Its log is the evidence for emails and logs.
      command: process.platform === "win32" ? ".\\mvnw.cmd -q spring-boot:run" : "./mvnw -q spring-boot:run",
      cwd: "../exposphere-backend",
      url: "http://localhost:8080/api/v1/health",
      env: { ENQUIRIES_ENABLED: "true" },
      reuseExistingServer: false,
      timeout: 180_000,
      stdout: "pipe",
    },
    {
      command: "npx next dev -p 3000",
      url: "http://localhost:3000",
      env: { NEXT_PUBLIC_ENQUIRIES_ENABLED: "true", NEXT_PUBLIC_API_BASE_URL: "http://localhost:8080" },
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
