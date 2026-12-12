import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Services overview (2.5)", () => {
  test("TC-2.5-11: solid header, Services active, page title", async ({ page }) => {
    await page.goto("/services");
    await expect(page.getByRole("banner")).toHaveAttribute("data-state", "solid");
    await expect(page).toHaveTitle("Services · ExpoSphere");
    const width = page.viewportSize()!.width;
    if (width >= 1024) {
      // From 2.6 Services is a dropdown: the trigger shows the active state, "All Services" carries aria-current.
      const trigger = page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Services" });
      await expect(trigger).toHaveAttribute("data-active", "true");
      await trigger.click();
      await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "All Services" })).toHaveAttribute("aria-current", "page");
    }
  });

  test("TC-2.5-06: card images are lazy with reserved size; no 'Sample image' badge in production", async ({ page }) => {
    await page.goto("/services");
    const imgs = page.locator("main ul img");
    await expect(imgs).toHaveCount(8);
    for (const img of await imgs.all()) {
      expect(await img.getAttribute("loading")).toBe("lazy");
      expect(await img.getAttribute("alt")).toBeTruthy();
    }
    await expect(page.getByText("Sample image")).toHaveCount(0);
  });

  test("TC-2.5-09: columns per width and no overflow", async ({ page }) => {
    await page.goto("/services");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    const tops = await page.locator("main ul > li").evaluateAll((lis) => lis.map((li) => Math.round(li.getBoundingClientRect().top)));
    const firstRow = tops.filter((t) => t === tops[0]).length;
    const width = page.viewportSize()!.width;
    expect(firstRow).toBe(width >= 1280 ? 4 : width >= 1024 ? 3 : width >= 640 ? 2 : 1);
  });

  test("axe: no WCAG 2.2 AA violations", async ({ page }) => {
    await page.goto("/services");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});
