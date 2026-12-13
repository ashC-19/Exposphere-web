import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Homepage (2.2)", () => {
  test("TC-2.2-05: hero image eager and preloaded; CLS ≤ 0.1", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("main section").first().locator("img").first();
    await expect(hero).not.toHaveAttribute("loading", "lazy");
    // Next.js 16 `preload` = a <link rel="preload" as="image"> in <head> (docs: components/image.md#preload).
    await expect(page.locator('head link[rel="preload"][as="image"][imagesrcset*="home-hero"]')).toHaveCount(1);
    const cls = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let total = 0;
          new PerformanceObserver((list) => {
            for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) total += e.value;
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => resolve(total), 1500);
        }),
    );
    expect(cls).toBeLessThanOrEqual(0.1);
  });

  test("TC-2.2-06: hero height in range; CTAs visible without scrolling", async ({ page }) => {
    await page.goto("/");
    const { width } = page.viewportSize()!;
    const box = (await page.locator("main section").first().boundingBox())!;
    if (width >= 1024) {
      expect(box.height).toBeGreaterThanOrEqual(600);
      expect(box.height).toBeLessThanOrEqual(780);
    } else {
      expect(box.height).toBeGreaterThanOrEqual(560);
      expect(box.height).toBeLessThanOrEqual(720);
    }
    await expect(page.getByRole("main").getByRole("link", { name: /Discuss Your Event/ })).toBeInViewport();
    await expect(page.getByRole("link", { name: /Explore Our Services/ })).toBeInViewport();
  });

  test("TC-2.2-07: reduced motion — hero entrance and scroll indicator are static", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const durations = await page.evaluate(() =>
      [...document.querySelectorAll("main section:first-of-type *")]
        .map((el) => getComputedStyle(el))
        .filter((cs) => cs.animationName !== "none")
        .map((cs) => parseFloat(cs.animationDuration) * (cs.animationDuration.endsWith("ms") ? 1 : 1000)),
    );
    expect(durations.length).toBeGreaterThan(0);
    for (const d of durations) expect(d).toBeLessThanOrEqual(0.01);
  });

  test("hero text is never transparent, even if animations are paused", async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener("DOMContentLoaded", () => document.getAnimations().forEach((a) => a.pause()));
    });
    await page.goto("/");
    const opacities = await page.locator("main section").first().evaluate((section) =>
      [...section.querySelectorAll("h1, p, a")].map((el) => {
        let o = 1;
        for (let n: Element | null = el; n && n !== section; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
        return o;
      }),
    );
    for (const o of opacities) expect(o).toBe(1);
  });

  test("TC-2.2-14: below-fold images are lazy", async ({ page }) => {
    await page.goto("/");
    const lazy = await page.locator("main section").nth(1).locator("img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("loading")));
    expect(lazy).toEqual(["lazy"]);
    await expect(page.locator("main ul img")).toHaveCount(8);
    for (const l of await page.locator("main ul img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("loading")))) expect(l).toBe("lazy");
  });

  test("TC-2.2-16: service grid 4 / 2 / 1 columns; no overflow", async ({ page }) => {
    await page.goto("/");
    const { width } = page.viewportSize()!;
    const tops = await page.locator("main ul > li").evaluateAll((lis) => lis.map((li) => Math.round(li.getBoundingClientRect().top)));
    const perRow = tops.filter((t) => t === tops[0]).length;
    expect(perRow).toBe(width >= 1024 ? 4 : width >= 640 ? 2 : 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });

  test("TC-2.2-11: one Tab stop per card, with a visible ring around the card", async ({ page }) => {
    test.skip(page.viewportSize()!.width < 1024, "Keyboard check on desktop");
    await page.goto("/");
    const cards = page.locator("main ul > li article");
    await cards.first().locator("a").focus();
    for (let i = 0; i < 8; i++) {
      const focusedSlug = await page.evaluate(() => document.activeElement?.getAttribute("href"));
      expect(focusedSlug).toMatch(/^\/services\//);
      const outline = await cards.nth(i).evaluate((el) => getComputedStyle(el).outlineStyle);
      expect(outline).toBe("solid");
      await page.keyboard.press("Tab");
    }
    expect(await page.evaluate(() => document.activeElement?.textContent)).toMatch(/View All Services/);
  });

  test("TC-2.2-18 + a11y: title, solid header, no WCAG 2.2 AA violations", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("ExpoSphere · Where Every Moment Matters");
    await expect(page.getByRole("banner")).toHaveAttribute("data-state", "solid");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});
