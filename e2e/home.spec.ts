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
    const section = page.locator("main section").first();
    const full = (await section.boundingBox())!;
    // With the transparent header (Batch 16) the hero runs under it: measure the part below the header.
    const under = (await section.getAttribute("data-under-header")) === "true";
    const box = { height: full.height - (under ? (await page.getByRole("banner").boundingBox())!.height : 0) };
    if (width >= 1024) {
      expect(box.height).toBeGreaterThanOrEqual(600);
      expect(box.height).toBeLessThanOrEqual(780);
    } else {
      expect(box.height).toBeGreaterThanOrEqual(560);
      expect(box.height).toBeLessThanOrEqual(720);
    }
    const hero = page.locator("main section").first();
    await expect(hero.getByRole("link", { name: /Discuss Your Event/ })).toBeInViewport();
    // Explore Our Work once Our Work is live (5.6, with the E2E test content); Explore Our Services before.
    await expect(hero.getByRole("link", { name: /Explore Our (Work|Services)/ })).toBeInViewport();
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
    // Service cards (8) plus Featured Work cards when Our Work is live (5.6): all lazy.
    await expect(page.locator("main section:not([aria-labelledby='featured-work']) ul img")).toHaveCount(8);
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

  test("TC-2.3-13: no figures or statistics anywhere on the homepage", async ({ page }) => {
    await page.goto("/");
    // Fixed homepage copy only: Featured Work shows admin-managed project titles (5.6), which may contain a year.
    const text = await page.getByRole("main").evaluate((main) => {
      const copy = main.cloneNode(true) as HTMLElement;
      copy.querySelector("[aria-labelledby='featured-work']")?.remove();
      document.body.appendChild(copy);
      const t = copy.innerText;
      copy.remove();
      return t;
    });
    expect(text).not.toMatch(/\d/);
  });

  test("TC-2.3-17: every homepage link inside main reaches a 200 page", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = [...new Set(await page.locator("main a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!.split("#")[0])))];
    expect(hrefs).toEqual(expect.arrayContaining(["/contact", "/services", "/about"]));
    for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
    await page.mouse.wheel(0, 3000);
    await expect(page.getByRole("banner")).toHaveAttribute("data-state", "solid");
  });

  test("TC-2.3-12: production build shows no placeholder trust content or sample badges", async ({ page }) => {
    // E2E runs `next build && next start`; all trust records are placeholders, so the section must be absent.
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Trusted Relationships. Meaningful Experiences." })).toHaveCount(0);
    await expect(page.locator("main figure")).toHaveCount(0);
    await expect(page.getByText(/Sample (content|image)/)).toHaveCount(0);
    await expect(page.getByText(/^(Sample|Example) (Client|Events|Brands|Retail|Expo|Hospitality|Person)/)).toHaveCount(0);
  });

  test("TC-2.2-18 + a11y: title, transparent header over the hero, no WCAG 2.2 AA violations", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("ExpoSphere · Where Every Moment Matters");
    await expect(page.getByRole("banner")).toHaveAttribute("data-state", "transparent");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});
