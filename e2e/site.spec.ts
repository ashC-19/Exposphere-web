import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { existsSync } from "node:fs";
import { services } from "../src/content/services";

// 2.8 site-wide verification against the production build. Every public route, every check.
// With the E2E test content (3 projects, 28 gallery images) Our Work and Gallery are live and join the routes (5.6).
const live = existsSync(".e2e-content.json");
const ROUTES = ["/", "/about", "/services", ...services.map((s) => `/services/${s.slug}`), "/contact", ...(live ? ["/our-work", "/gallery"] : [])];
const NOT_YET = live ? /^\/(privacy|terms|faqs|admin)/ : /^\/(our-work|gallery|privacy|terms|faqs|admin)/;

const headerBottom = async (page: Page) => {
  const box = await page.getByRole("banner").boundingBox();
  return box ? box.y + box.height : 0;
};

test.describe("Site-wide (2.8)", () => {
  // Each test walks all 13 routes (15 with Our Work and Gallery live).
  test.describe.configure({ timeout: 180_000 });

  test("TC-2.8-01/02/08/11/22: every route loads directly and on refresh, shared shell, one h1, no skipped levels, unique metadata", async ({ page }) => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const route of ROUTES) {
      expect((await page.goto(route))!.status(), route).toBe(200);
      expect((await page.reload())!.status(), `${route} refresh`).toBe(200);
      await expect(page.getByRole("link", { name: "Skip to main content" })).toHaveCount(1);
      await expect(page.getByRole("banner")).toHaveAttribute("data-state", route === "/" ? "transparent" : "solid");
      await expect(page.locator("main#main")).toHaveCount(1);
      await expect(page.getByRole("contentinfo")).toHaveCount(1);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      const levels = await page.locator("main").evaluate((m) => [...m.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => Number(h.tagName[1])));
      expect(levels.filter((l) => l === 1), route).toHaveLength(1);
      expect(levels[0], route).toBe(1);
      for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `${route} heading ${i}`).toBeLessThanOrEqual(1);
      titles.add(await page.title());
      descriptions.add((await page.locator('meta[name="description"]').getAttribute("content"))!);
    }
    expect(titles.size).toBe(ROUTES.length);
    expect(descriptions.size).toBe(ROUTES.length);
  });

  test("TC-2.8-03: every internal link on every page resolves; nothing points at unbuilt pages", async ({ page, request }) => {
    test.skip(page.viewportSize()!.width < 1024, "Same HTML at every width; crawl once");
    const checked = new Map<string, number>();
    for (const route of ROUTES) {
      await page.goto(route);
      const hrefs = await page.$$eval("a[href^='/']", (as) => as.map((a) => a.getAttribute("href")!));
      for (const href of hrefs) {
        expect(href, `${route} → ${href}`).not.toMatch(NOT_YET);
        const path = href.split("#")[0].split("?")[0] || "/";
        if (!checked.has(path)) checked.set(path, (await request.get(path)).status());
        expect(checked.get(path), `${route} → ${href}`).toBe(200);
      }
    }
  });

  test("TC-2.8-04/05: branded 404 with noindex and links; admin and design-system are 404; no admin links", async ({ page, request }) => {
    // TC-5.6-07: no FAQ page (no genuine FAQ content yet, Q-5.6-2)
    for (const url of ["/no-such-page", "/admin", "/design-system", "/services/not-a-service", "/privacy", "/terms", "/faqs"]) {
      expect((await request.get(url)).status(), url).toBe(404);
    }
    await page.goto("/no-such-page");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toHaveText("Page not found");
    await expect(main.getByRole("link", { name: "Go to the homepage" })).toHaveAttribute("href", "/");
    await expect(main.getByRole("link", { name: "View all services" })).toHaveAttribute("href", "/services");
    await expect(main.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/contact");
    for (const route of ROUTES) {
      await page.goto(route);
      expect(await page.locator("a[href*='admin'], a[href*='design-system'], a[href*=':3001']").count(), route).toBe(0);
    }
  });

  test("TC-2.8-06: no console errors, page errors or backend calls on any page", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    page.on("request", (r) => /:8080|\/api\//.test(r.url()) && problems.push(`backend call: ${r.url()}`));
    for (const route of ROUTES) {
      await page.goto(route);
      await page.mouse.wheel(0, 4000);
      await page.waitForLoadState("networkidle");
    }
    expect(problems).toEqual([]);
  });

  test("TC-2.8-07: main journey — home → services → Corporate Events → enquiry → validation → honest notice", async ({ page }) => {
    await page.goto("/");
    // The hero offers Explore Our Work once Our Work is live (5.6); the Services preview always leads to Services.
    await page.getByRole("main").getByRole("link", { name: "View All Services" }).click();
    await expect(page).toHaveURL(/\/services$/);
    await page.getByRole("main").getByRole("link", { name: "Corporate Events" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Corporate Events");
    await page.getByRole("link", { name: /Discuss This Service/ }).first().click();
    await expect(page).toHaveURL(/\/contact\?service=corporate-events$/);
    await expect(page.getByLabel(/^Service/)).toHaveValue("corporate-events");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.locator("form").getByRole("alert")).toBeVisible();
    await page.getByRole("radio", { name: "Event enquiry" }).check();
    await page.getByLabel(/^Full name/).fill("Test Person");
    await page.getByLabel(/^Email/).fill("test@example.com");
    await page.getByLabel(/Tell us about your event/).fill("Testing the enquiry journey.");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page.getByText(/Online enquiries are not active yet/)).toBeVisible();
  });

  test("TC-2.8-09: mobile menu reaches every top-level page and closes", async ({ page }) => {
    test.skip(page.viewportSize()!.width >= 1024, "Overlay menu is below 1024 px only");
    await page.goto("/");
    const pages = [["About Us", "/about"], ["All Services", "/services"], ...(live ? [["Our Work", "/our-work"], ["Gallery", "/gallery"]] : []), ["Contact", "/contact"]] as const;
    for (const [label, path] of pages) {
      await page.getByRole("button", { name: "Open menu" }).click();
      const dialog = page.getByRole("dialog", { name: "Menu" });
      if (label === "All Services") await dialog.getByRole("button", { name: "Services" }).click();
      await dialog.getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(dialog).toBeHidden();
      expect(await page.evaluate(() => !!document.activeElement?.closest("dialog"))).toBe(false);
    }
  });

  test("TC-2.8-10: zero WCAG 2.2 A/AA violations on every page", async ({ page }) => {
    for (const route of [...ROUTES, "/no-such-page"]) {
      await page.goto(route);
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(r.violations.map((v) => `${route} ${v.id}: ${v.nodes.length}`)).toEqual([]);
    }
  });

  test("TC-2.8-12: keyboard focus is never hidden under the sticky header (SC 2.4.11)", async ({ page }) => {
    test.skip(page.viewportSize()!.width < 1024, "Desktop keyboard pass");
    for (const route of ROUTES) {
      await page.goto(route);
      const limit = await headerBottom(page);
      await page.locator("body").press("Tab"); // skip link
      for (let i = 0; i < 60; i++) {
        await page.keyboard.press("Tab");
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const r = el.getBoundingClientRect();
          return { inHeader: !!el.closest("header"), bottom: r.bottom, tag: el.tagName, text: el.textContent?.slice(0, 30) };
        });
        if (!info) break;
        if (!info.inHeader) expect(info.bottom, `${route} ${info.tag} "${info.text}"`).toBeGreaterThan(limit);
      }
    }
  });

  test("TC-2.8-13: every image has alt; images below the first screen are lazy", async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route);
      const imgs = await page.$$eval("img", (list) =>
        list.map((i) => ({ src: i.getAttribute("src"), alt: i.getAttribute("alt"), loading: i.getAttribute("loading"), top: i.getBoundingClientRect().top + scrollY })),
      );
      const fold = page.viewportSize()!.height;
      for (const img of imgs) {
        expect(img.alt, `${route} ${img.src}`).not.toBeNull();
        if (img.top > fold * 1.5) expect(img.loading, `${route} ${img.src}`).toBe("lazy");
      }
    }
  });

  test("TC-2.8-15: reduced motion — no animation or transition longer than 0.01 ms on any page", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of ROUTES) {
      await page.goto(route);
      const longest = await page.evaluate(() => {
        const ms = (v: string) => Math.max(...v.split(",").map((t) => parseFloat(t) * (t.trim().endsWith("ms") ? 1 : 1000)));
        return Math.max(0, ...[...document.querySelectorAll("*")].map((el) => { const cs = getComputedStyle(el); return Math.max(ms(cs.animationDuration), ms(cs.transitionDuration)); }));
      });
      expect(longest, route).toBeLessThanOrEqual(0.01);
    }
  });

  test("TC-2.8-16/17: no horizontal scroll at 320, 640 (200% zoom of 1280), 1024, 1280 and landscape 812×375", async ({ page }) => {
    test.skip(page.viewportSize()!.width < 1024, "Sets its own sizes");
    for (const [width, height] of [[320, 800], [640, 800], [1024, 768], [1280, 800], [812, 375]]) {
      await page.setViewportSize({ width, height });
      for (const route of ROUTES) {
        await page.goto(route);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${route} @${width}×${height}`).toBe(0);
      }
    }
  });

  test("TC-2.8-17: controls meet the 24 px target size (SC 2.5.8; links inside sentences exempt)", async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route);
      const small = await page.$$eval("a, button, input, select, textarea", (els) =>
        els
          .filter((el) => (el as HTMLElement).offsetParent !== null && !el.closest("p"))
          // A radio/checkbox inside its <label> is clicked through the whole label, so the label is the target.
          .map((el) => ({ el: `${el.tagName} "${el.textContent?.trim().slice(0, 25) || (el as HTMLInputElement).name}"`, r: (el.closest("label") ?? el).getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && (r.height < 24 || r.width < 24))
          .map(({ el, r }) => `${el} ${Math.round(r.width)}×${Math.round(r.height)}`),
      );
      expect(small, route).toEqual([]);
    }
  });

  test("TC-2.8-18: layout shift ≤ 0.1 on the key pages", async ({ page }) => {
    for (const route of ["/", "/services", "/services/corporate-events", "/contact"]) {
      await page.goto(route);
      const cls = await page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            let total = 0;
            new PerformanceObserver((list) => {
              for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) total += e.value;
            }).observe({ type: "layout-shift", buffered: true });
            setTimeout(() => resolve(total), 1200);
          }),
      );
      expect(cls, route).toBeLessThanOrEqual(0.1);
    }
  });

  test("TC-2.8-18: slow device (8× CPU) — the contact columns do not jump while the page streams in", async ({ page }) => {
    test.skip(page.viewportSize()!.width < 1024, "Two-column layout is desktop only");
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 8 });
    await page.addInitScript(() => {
      (window as unknown as { cls: number }).cls = 0;
      new PerformanceObserver((l) =>
        (l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]).forEach(
          (e) => !e.hadRecentInput && ((window as unknown as { cls: number }).cls += e.value),
        ),
      ).observe({ type: "layout-shift", buffered: true });
    });
    for (let run = 0; run < 3; run++) {
      await page.goto("/contact?service=corporate-events");
      await page.waitForTimeout(1500);
      expect(await page.evaluate(() => (window as unknown as { cls: number }).cls), `run ${run}`).toBeLessThanOrEqual(0.1);
    }
  });
});
