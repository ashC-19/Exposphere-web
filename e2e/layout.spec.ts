import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { buildNav, ctaFor, pageReady } from "../src/content/navigation";

const navItems = buildNav(pageReady);
const hasMenu = navItems.length > 0 || ctaFor(pageReady) !== null;
const servicesItem = navItems.find((i) => i.children);
const isNarrow = (w: number) => w < 1024;

test.describe("Shared layout (2.1)", () => {
  test("TC-2.1-02: first Tab stop is the skip link and it moves focus to main", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium");
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();
  });

  test("landmarks and logo", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await expect(page.getByRole("banner").getByRole("link", { name: "ExpoSphere – home" }).first()).toHaveAttribute("href", "/");
  });

  test("TC-2.1-10 / TC-16-03/04: homepage header is transparent over the hero, solid after scrolling", async ({ page }) => {
    await page.goto("/");
    const header = page.getByRole("banner");
    await expect(header).toHaveAttribute("data-state", "transparent");
    await expect(header.getByRole("link", { name: "ExpoSphere – home" }).locator("img")).toHaveAttribute("src", /logo-wordmark-dark/);
    const height = (await header.boundingBox())!.height;
    // The hero runs up under the header: it starts at the very top of the page.
    expect((await page.locator("main section").first().boundingBox())!.y).toBe(0);
    await page.mouse.wheel(0, 600);
    await expect(header).toHaveAttribute("data-state", "solid");
    await expect(header.getByRole("link", { name: "ExpoSphere – home" }).locator("img")).toHaveAttribute("src", /logo-wordmark\.png/);
    expect((await header.boundingBox())!.height).toBe(height);
  });

  test("TC-16-06: the menu button is visible and works on the transparent homepage header", async ({ page }) => {
    test.skip(page.viewportSize()!.width >= 1024, "Overlay menu is below 1024 px only");
    await page.goto("/");
    const open = page.getByRole("button", { name: "Open menu" });
    await expect(open).toBeVisible();
    expect(await open.evaluate((b) => getComputedStyle(b).color)).toBe("rgb(255, 255, 255)");
    await open.click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
  });

  test("TC-2.1-12: header height is constant while scrolling and nothing shifts", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const header = page.getByRole("banner");
    const before = (await header.boundingBox())!.height;
    // Count only shifts from the scroll onwards; load-time shifts are TC-2.8-18 (≤ 0.1).
    await page.evaluate(() => {
      (window as unknown as { scrollCls: number }).scrollCls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[])
          if (!e.hadRecentInput) (window as unknown as { scrollCls: number }).scrollCls += e.value;
      }).observe({ type: "layout-shift" });
    });
    await page.mouse.wheel(0, 900);
    // Wait for the scroll to settle (a fixed 400 ms was flaky under full parallel load in 2.8).
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await expect.poll(async () => (await header.boundingBox())!.y).toBe(0); // sticky: still visible at the top
    expect((await header.boundingBox())!.height).toBe(before);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as unknown as { scrollCls: number }).scrollCls)).toBe(0);
  });

  test("TC-2.1-13: reduced motion removes the header colour transition", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    // The global reduced-motion rule (1.4 tokens) sets 0.01ms; the header also drops its transition property.
    const { property, duration } = await page
      .getByRole("banner")
      .evaluate((el) => ({ property: getComputedStyle(el).transitionProperty, duration: getComputedStyle(el).transitionDuration }));
    const effectivelyInstant = duration.split(",").every((d) => parseFloat(d) * (d.trim().endsWith("ms") ? 1 : 1000) <= 0.01);
    expect(property === "none" || effectivelyInstant).toBe(true);
  });

  test("TC-2.1-19/20/21/22: footer contact, social and no legal links", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link", { name: "info@exposphere.in" })).toHaveAttribute("href", "mailto:info@exposphere.in");
    await expect(footer.getByRole("link", { name: "+91 75063 83386" })).toHaveAttribute("href", "tel:+917506383386");
    await expect(footer.getByText("WHERE EVERY MOMENT MATTERS.")).toBeVisible();
    for (const name of ["LinkedIn", "Instagram", "X", "Facebook", "YouTube"])
      await expect(footer.getByRole("link", { name, exact: true })).toBeVisible();
    await expect(footer.getByRole("link", { name: /privacy|terms|cookie/i })).toHaveCount(0);
  });

  test("TC-2.1-23: no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
  });

  test("X-6: every internal link on the page resolves (no links to unbuilt pages)", async ({ page, request }) => {
    await page.goto("/");
    const hrefs = await page.$$eval("a[href^='/']", (as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
    for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
  });

  test("TC-2.1-25: the design-system preview page is 404 in production", async ({ request }) => {
    expect((await request.get("/design-system")).status()).toBe(404);
  });

  test("axe: no WCAG 2.2 AA violations on the homepage", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});

test.describe("Navigation controls (run once destinations exist)", () => {
  test("TC-2.1-14/15/16: mobile menu opens, traps focus, locks scroll and closes", async ({ page }) => {
    test.skip(!hasMenu, "No nav destination is ready yet; covered by unit tests until Batch 9 (Contact).");
    test.skip(!isNarrow(page.viewportSize()!.width), "Overlay menu is below 1024 px only");
    await page.goto("/");
    const openBtn = page.getByRole("button", { name: "Open menu" });
    await openBtn.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close menu" })).toBeFocused();
    // Native modal dialog: the page behind is inert. Chromium may pass Tab to its own toolbar (focus on <body>)
    // before returning to the dialog; focus must never reach a page element behind the menu.
    let returnedInside = false;
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press("Tab");
      const where = await page.evaluate(() =>
        document.activeElement?.closest("dialog") ? "dialog" : document.activeElement === document.body ? "browser" : "background",
      );
      expect(where).not.toBe("background");
      if (i > 0 && where === "dialog") returnedInside = true;
    }
    expect(returnedInside).toBe(true);
    const y = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 600);
    expect(await page.evaluate(() => window.scrollY)).toBe(y);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(openBtn).toBeFocused();
  });

  test("TC-2.1-23: the header CTA shows on desktop and moves into the menu below 1024 px", async ({ page }) => {
    test.skip(!ctaFor(pageReady), "Contact page not ready yet (Batch 9).");
    await page.goto("/");
    const headerCta = page.getByRole("banner").getByRole("link", { name: /Discuss Your Event/ }).first();
    if (isNarrow(page.viewportSize()!.width)) await expect(headerCta).toBeHidden();
    else await expect(headerCta).toBeVisible();
  });

  test("TC-2.1-06/07: Services dropdown by click and keyboard (desktop)", async ({ page }) => {
    test.skip(!servicesItem, "Services detail pages are not ready yet; covered by unit tests until Batch 11.");
    test.skip(isNarrow(page.viewportSize()!.width), "Dropdown is 1024 px and wider");
    await page.goto("/");
    const trigger = page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Services" });
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();
  });
});
