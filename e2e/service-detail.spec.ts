import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { services } from "../src/content/services";

test.describe("Service detail pages (2.6)", () => {
  test("TC-2.6-01/12: every service page loads directly with its h1", async ({ page }) => {
    for (const s of services) {
      const res = await page.goto(`/services/${s.slug}`);
      expect(res!.status(), s.slug).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(s.name);
      await expect(page).toHaveTitle(`${s.name} · ExpoSphere`);
    }
  });

  test("TC-2.6-02: unknown slug and unknown URL return the branded 404", async ({ page }) => {
    for (const url of ["/services/does-not-exist", "/no-such-page"]) {
      const res = await page.goto(url);
      expect(res!.status(), url).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
      await expect(page.getByRole("banner")).toBeVisible();
    }
  });

  test("TC-2.6-08: Discuss This Service opens the form with the service preselected", async ({ page }) => {
    await page.goto("/services/corporate-events");
    await page.getByRole("link", { name: /Discuss This Service/ }).first().click();
    await expect(page).toHaveURL(/\/contact\?service=corporate-events$/);
    await expect(page.getByLabel(/^Service/)).toHaveValue("corporate-events");
    await expect(page.getByText("You're enquiring about: Corporate Events")).toBeVisible();
  });

  test("TC-2.6-10: Services is active on detail pages (desktop)", async ({ page }) => {
    test.skip(page.viewportSize()!.width < 1024, "Desktop nav only");
    await page.goto("/services/fashion-shows");
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Services" })).toHaveAttribute("data-active", "true");
  });

  test("TC-2.5-03/10: overview cards link to detail pages with one Tab stop each", async ({ page }) => {
    await page.goto("/services");
    const links = page.locator("main ul > li a");
    await expect(links).toHaveCount(8);
    expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(services.map((s) => `/services/${s.slug}`));
    await links.first().focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/services\/exhibitions-trade-shows$/);
  });

  test("TC-2.6-14: no overflow and no WCAG 2.2 AA violations", async ({ page }) => {
    await page.goto("/services/concerts-entertainment");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});
