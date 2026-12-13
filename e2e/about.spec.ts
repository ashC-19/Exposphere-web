import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("About Us (2.4)", () => {
  test("TC-2.4-02/13: solid header, footer, title", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("banner")).toHaveAttribute("data-state", "solid");
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await expect(page).toHaveTitle("About Us · ExpoSphere");
  });

  test("TC-2.4-04: /about#approach lands below the sticky header", async ({ page }) => {
    await page.goto("/about#approach");
    await page.waitForTimeout(300);
    const header = (await page.getByRole("banner").boundingBox())!;
    const heading = (await page.getByRole("heading", { name: "Our Approach" }).boundingBox())!;
    expect(heading.y).toBeGreaterThanOrEqual(header.y + header.height);
    expect(heading.y).toBeLessThan(page.viewportSize()!.height / 2);
  });

  test("TC-2.4-14: About Us is active in the desktop nav; homepage links to the story", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Discover Our Story/ })).toHaveAttribute("href", "/about");
    if (page.viewportSize()!.width >= 1024) {
      await page.goto("/about");
      await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About Us" })).toHaveAttribute("aria-current", "page");
    }
  });

  test("closing CTA buttons stay on one line at the standard height", async ({ page }) => {
    await page.goto("/about");
    const buttons = page.locator("main section").last().getByRole("link");
    await expect(buttons).toHaveCount(2);
    for (const box of await buttons.evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height))) expect(box).toBeLessThanOrEqual(52);
  });

  test("TC-2.4-11/12: no overflow, readable lines, no WCAG 2.2 AA violations", async ({ page }) => {
    await page.goto("/about");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    // Widest rendered line of text (not the box), in em; 75 characters ≈ 75 × 0.6 em for Inter/Manrope.
    const widest = await page.locator("main p").evaluateAll((ps) =>
      Math.max(
        ...ps.map((p) => {
          const range = document.createRange();
          range.selectNodeContents(p);
          const lines = [...range.getClientRects()].map((r) => r.width);
          return Math.max(0, ...lines) / parseFloat(getComputedStyle(p).fontSize);
        }),
      ),
    );
    expect(widest).toBeLessThanOrEqual(75 * 0.6);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});
