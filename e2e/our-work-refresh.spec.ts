import { expect, request, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";

/**
 * TC-5.4-05 (opt-in, takes about 6 minutes): a project unpublished in the admin disappears from the website after the
 * 5-minute refresh. Run on its own, because it unpublishes a test project the other tests use:
 *   E2E_SLOW=1 npx playwright test e2e/our-work-refresh.spec.ts --project=desktop
 */
type Content = { projects: { slug: string; title: string }[] };
const content: Content | null = existsSync(".e2e-content.json") ? JSON.parse(readFileSync(".e2e-content.json", "utf8")) : null;

test("TC-5.4-05: an unpublished project disappears after the refresh", async ({ page, request }) => {
  test.skip(!process.env.E2E_SLOW || !content, "opt-in: E2E_SLOW=1, with the E2E test content");
  test.setTimeout(10 * 60_000);
  const gamma = content!.projects[2];
  await page.goto(`/our-work/${gamma.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(gamma.title);
  await page.goto("/our-work");
  await expect(page.getByRole("link", { name: gamma.title })).toBeVisible();

  const { api, headers } = await session();
  const list = (await (await api.get("/api/v1/admin/projects?size=100")).json()).respBody as { id: number; slug: string }[];
  const id = list.find((p) => p.slug === gamma.slug)!.id;
  const detail = (await (await api.get(`/api/v1/admin/projects/${id}`)).json()).respBody[0];
  expect((await api.post(`/api/v1/admin/projects/${id}/actions`, { headers, data: { action: "UNPUBLISH", version: detail.version } })).ok()).toBe(true);
  await api.dispose();

  await page.waitForTimeout(305_000);
  // The first visit after the refresh time still gets the old page and starts the refresh; then it is gone.
  await request.get(`/our-work/${gamma.slug}`);
  await request.get("/our-work");
  await expect.poll(async () => (await request.get(`/our-work/${gamma.slug}`)).status(), { timeout: 30_000 }).toBe(404);
  await expect.poll(async () => (await request.get("/our-work")).text(), { timeout: 30_000 }).not.toContain(gamma.title);
});

/** The fake ADMIN account from the admin app's git-ignored .env.e2e.local (as in content-setup.mts). */
async function session() {
  const values = Object.fromEntries(
    readFileSync("../exposphere-admin/.env.e2e.local", "utf8")
      .split(/\r?\n/)
      .map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/))
      .filter((m): m is RegExpMatchArray => m !== null)
      .map((m) => [m[1], m[2].trim()]),
  );
  const api = await request.newContext({ baseURL: process.env.E2E_API_BASE_URL ?? "http://localhost:8081", extraHTTPHeaders: { Origin: "http://localhost:3001" } });
  const csrf = (await (await api.get("/api/v1/auth/csrf")).json()).respBody[0];
  const login = await api.post("/api/v1/auth/login", {
    headers: { [csrf.headerName]: csrf.token },
    data: { email: values.E2E_ADMIN_EMAIL, password: values.E2E_ADMIN_PASSWORD },
  });
  expect(login.ok()).toBe(true);
  return { api, headers: { [csrf.headerName]: (await login.json()).respBody[0].csrfToken as string } };
}
