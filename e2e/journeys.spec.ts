import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";

/**
 * Sub-module 5.6 on the production build: connected journeys once Our Work and Gallery are live. Uses the E2E test
 * content (alpha: Corporate Events, featured, also lists Brand Activations; beta: Luxury Weddings; gamma: Brand
 * Activations). The state before Our Work is live is covered by the unit tests and the Phase 2 suites.
 */
type Content = { projects: { slug: string; title: string; category: string }[] };
const content: Content | null = existsSync(".e2e-content.json") ? JSON.parse(readFileSync(".e2e-content.json", "utf8")) : null;
const [alpha, beta, gamma] = content?.projects ?? [];

test.beforeEach(() => test.skip(!content, "no E2E test content (needs the admin app's .env.e2e.local)"));

async function axe(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

test("TC-5.6-01: Our Work and Gallery appear in the header and footer", async ({ page }) => {
  await page.goto("/about");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "Our Work", exact: true })).toHaveAttribute("href", "/our-work");
  await expect(footer.getByRole("link", { name: "Gallery", exact: true })).toHaveAttribute("href", "/gallery");
  if (page.viewportSize()!.width >= 1024) {
    const nav = page.getByRole("banner").getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "Our Work", exact: true })).toHaveAttribute("href", "/our-work");
    await expect(nav.getByRole("link", { name: "Gallery", exact: true })).toHaveAttribute("href", "/gallery");
  }
});

test("TC-5.6-02 / 03: homepage Featured Work and the restored Our Work CTAs", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator("main section").first();
  await expect(hero.getByRole("link", { name: /Explore Our Work/ })).toHaveAttribute("href", "/our-work");
  const featured = page.getByRole("region", { name: "Featured Work" });
  await expect(featured).toBeVisible();
  // Between Services and Why Choose ExpoSphere?
  const order = await page.locator("main section h2").allTextContents();
  expect(order.indexOf("Featured Work")).toBe(order.indexOf("Experiences Designed Around Your Vision.") + 1);
  expect(order[order.indexOf("Featured Work") + 1]).toBe("Why Choose ExpoSphere?");
  await expect(featured.getByRole("heading", { level: 3 })).toHaveText([alpha.title, beta.title, gamma.title]);
  const lead = featured.locator("article").first().locator("div").first();
  const box = (await lead.boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
  await featured.getByRole("link", { name: /View All Projects/ }).click();
  await expect(page).toHaveURL(/\/our-work$/);

  for (const path of ["/", "/about"]) {
    await page.goto(path);
    const closing = page.locator("main section").last();
    await expect(closing.getByRole("link", { name: /Explore Our Work/ })).toHaveAttribute("href", "/our-work");
  }
  await page.goto("/contact");
  await expect(page.getByRole("link", { name: /View Our Work/ })).toHaveAttribute("href", "/our-work");
});

test("TC-5.6-04: services and projects link both ways", async ({ page }) => {
  await page.goto("/services/brand-activations");
  const relevant = page.getByRole("list", { name: "Relevant projects" });
  // gamma by category, alpha because it lists Brand Activations; manual order.
  await expect(relevant.getByRole("heading")).toHaveText([alpha.title, gamma.title]);
  await page.goto("/services/sports-events");
  await expect(page.getByRole("heading", { name: "Relevant projects" })).toHaveCount(0);

  await page.goto(`/our-work/${alpha.slug}`);
  const involved = page.getByRole("list", { name: "Services involved" });
  await expect(involved.getByRole("link")).toHaveText(["Corporate Events", "Brand Activations"]);
  await involved.getByRole("link", { name: "Corporate Events" }).click();
  await expect(page).toHaveURL(/\/services\/corporate-events$/);
  await expect(page.getByRole("list", { name: "Relevant projects" }).getByRole("link", { name: new RegExp(alpha.title) })).toBeVisible();
  await axe(page);
});

test("TC-5.6-05: Discuss Your Event from a case study carries the project into the form", async ({ page }) => {
  await page.goto(`/our-work/${alpha.slug}`);
  await page.getByRole("main").getByRole("link", { name: /Discuss Your Event/ }).last().click();
  await expect(page).toHaveURL(new RegExp(`/contact\\?service=corporate-events&project=${alpha.slug}$`));
  await expect(page.getByText(`About: ${alpha.title}`)).toBeVisible();
  await expect(page.getByLabel(/^Service/)).toHaveValue("corporate-events");
  await axe(page);
  await page.getByRole("button", { name: `Remove project: ${alpha.title}` }).click();
  await expect(page.getByText(/^About:/)).toHaveCount(0);

  // An unknown or unpublished project is ignored.
  await page.goto("/contact?project=web-e2e-not-a-project");
  await expect(page.getByText(/^About:/)).toHaveCount(0);
});
