import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFileSync, existsSync } from "node:fs";

/**
 * Sub-module 5.4 on the production build. The pages were generated from three test projects (plain-colour test
 * images) and the development seed, whose placeholder projects must not appear (TC-5.4-11).
 */
type Content = { projects: { slug: string; title: string; category: string }[]; draft: { slug: string; title: string; previewPath: string } };
const content: Content | null = existsSync(".e2e-content.json") ? JSON.parse(readFileSync(".e2e-content.json", "utf8")) : null;
const [alpha, beta, gamma] = content?.projects ?? [];

test.beforeEach(() => test.skip(!content, "no E2E test content (needs the admin app's .env.e2e.local)"));

async function axe(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

test("TC-5.4-01 / 11: listing shows the published projects in order, never a placeholder", async ({ page }) => {
  const response = await page.goto("/our-work");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Experiences We've Brought to Life.");
  const cards = page.getByRole("list", { name: "Projects" }).getByRole("listitem");
  await expect(cards.getByRole("heading")).toHaveText([alpha.title, beta.title, gamma.title]);
  await expect(page.getByText(/Placeholder|Sample content|Sample image/)).toHaveCount(0);
  const first = cards.first();
  await expect(first.getByText("Corporate Events")).toBeVisible();
  await expect(first.getByText("View Project")).toBeVisible();
  // Fixed 4:3 frame: no layout shift while the image loads.
  const ratio = await first.locator("img").evaluate((img) => img.parentElement!.getBoundingClientRect().width / img.parentElement!.getBoundingClientRect().height);
  expect(ratio).toBeCloseTo(4 / 3, 1);
  await expect(first.getByRole("img", { name: "Test image 1: a plain colour panel" })).toBeVisible();
  await axe(page);
});

test("TC-5.4-02: no filters with three projects; an unknown category shows everything", async ({ page }) => {
  await page.goto("/our-work?category=nope&page=7");
  await expect(page.getByRole("navigation", { name: "Filter projects by category" })).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Projects" }).getByRole("listitem")).toHaveCount(3);
});

test("TC-5.4-03: the case study shows each filled section once, lists, and HTML as text", async ({ page }) => {
  await page.goto(`/our-work/${alpha.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(alpha.title);
  const facts = page.getByRole("region", { name: "Project snapshot" });
  await expect(facts.getByRole("term")).toHaveText(["Category", "Client", "Location", "Date"]);
  await expect(facts.getByText("February 2026")).toBeVisible();
  for (const heading of ["Overview", "The Challenge", "Our Approach", "The Outcome", "Project gallery"]) {
    await expect(page.getByRole("heading", { level: 2, name: heading, exact: true })).toHaveCount(1);
  }
  await expect(page.getByRole("heading", { name: "Execution" })).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Our Approach" }).getByRole("listitem")).toHaveText(["first step", "second step"]);
  await expect(page.getByText("<b>tags shown as text</b>", { exact: false })).toBeVisible();
  await expect(page.locator("main b")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Project gallery" }).getByText("A test caption")).toBeVisible();
  await axe(page);

  await page.goto(`/our-work/${beta.slug}`);
  await expect(page.getByRole("region", { name: "Project snapshot" }).getByRole("term")).toHaveText(["Category"]);
  await expect(page.getByRole("region", { name: "Project gallery" })).toHaveCount(0);
});

test("TC-5.4-04: breadcrumbs, previous / next in order (none at the ends), related links all work", async ({ page, request }) => {
  await page.goto(`/our-work/${beta.slug}`);
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link")).toHaveText(["Home", "Our Work"]);
  const pager = page.getByRole("navigation", { name: "More projects" });
  await expect(pager.getByRole("link", { name: new RegExp(`^Previous project\\W*${alpha.title}$`) })).toHaveAttribute("href", `/our-work/${alpha.slug}`);
  await expect(pager.getByRole("link", { name: new RegExp(`^Next project\\W*${gamma.title}$`) })).toHaveAttribute("href", `/our-work/${gamma.slug}`);
  await expect(page.getByRole("list", { name: "Related projects" }).getByRole("link")).toHaveText([alpha.title]);
  await expect(page.getByRole("main").getByRole("link", { name: /Discuss Your Event/ })).toHaveAttribute("href", `/contact?service=luxury-weddings&project=${beta.slug}`);

  await page.goto(`/our-work/${alpha.slug}`);
  await expect(page.getByRole("navigation", { name: "More projects" }).getByRole("link")).toHaveCount(1); // first: next only
  const hrefs = await page.locator("main a[href^='/']").evaluateAll((links) => [...new Set(links.map((a) => a.getAttribute("href")!))]);
  expect(hrefs).toContain("/services/brand-activations");
  for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
  await page.getByRole("link", { name: /Back to Our Work/ }).click();
  await expect(page).toHaveURL(/\/our-work$/);
});

test("TC-5.4-05 / 11: unknown, draft and placeholder addresses are the branded 404", async ({ page }) => {
  for (const slug of ["no-such-project", content!.draft.slug, "sample-garden-wedding"]) {
    const response = await page.goto(`/our-work/${slug}`);
    expect(response?.status(), slug).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/not found|can't find|couldn't find/i);
  }
});

test("TC-5.4-07: a preview link shows the draft with the banner; never indexed or cached; a bad token is 404", async ({ page }) => {
  const response = await page.goto(content!.draft.previewPath);
  expect(response?.status()).toBe(200);
  expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  expect(response?.headers()["cache-control"]).toContain("no-store");
  await expect(page.getByRole("status").filter({ hasText: "Preview — not published" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(content!.draft.title);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

  const bad = await page.goto(`/preview/our-work/${content!.draft.slug}?token=nonsense`);
  expect(bad?.status()).toBe(404);
  expect((await page.request.get(`/preview/our-work/${content!.draft.slug}`)).status()).toBe(404);
});

test("TC-5.4-08: no sideways scroll from 320 to 1440 px, 3 columns on desktop", async ({ page }) => {
  test.setTimeout(90_000);
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/our-work", `/our-work/${alpha.slug}`]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${path} at ${width}`).toBeLessThanOrEqual(0);
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/our-work");
  const columns = await page.getByRole("list", { name: "Projects" }).evaluate((ul) => getComputedStyle(ul).gridTemplateColumns.split(" ").length);
  expect(columns).toBe(3);
});

test("TC-5.4-09: images are optimised (AVIF / WebP), sized, lazy below the fold, the hero first", async ({ page }) => {
  const types: string[] = [];
  page.on("response", (r) => r.url().includes("/_next/image") && types.push(r.headers()["content-type"] ?? ""));
  await page.goto(`/our-work/${alpha.slug}`);
  // The cover is the likely LCP image: preloaded in the head, never lazy.
  const hero = page.locator("main section").first().locator("img");
  await expect(hero).toHaveAttribute("sizes", "100vw");
  await expect(hero).not.toHaveAttribute("loading", "lazy");
  const preloads = await page.locator('head link[rel="preload"][as="image"]').evaluateAll((links) => links.map((l) => l.getAttribute("imagesrcset") ?? ""));
  expect(preloads.some((set) => set.includes(encodeURIComponent("/media/")))).toBe(true);
  const gallery = page.getByRole("region", { name: "Project gallery" }).locator("img").first();
  await expect(gallery).toHaveAttribute("loading", "lazy");
  await expect(gallery).toHaveAttribute("sizes", /1200px/);
  await gallery.scrollIntoViewIfNeeded();
  await expect.poll(() => types.length).toBeGreaterThan(1);
  for (const type of types) expect(type).toMatch(/image\/(avif|webp)/);
});
