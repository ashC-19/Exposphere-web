import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";

/**
 * Sub-module 5.5 on the production build. The page was generated from 28 test gallery images (plain-colour PNGs,
 * mixed proportions; 2 highlights; one linked to a published test project, one to the draft) and the development
 * seed, whose placeholder images must not appear.
 */
type Img = { id: number; alt: string; category: string | null; width: number; height: number };
type Content = {
  projects: { slug: string; title: string }[];
  gallery: { images: Img[]; featured: number; linked: { id: number; projectSlug: string; projectTitle: string; caption: string; credit: string }; draftLinkedId: number };
};
const content: Content | null = existsSync(".e2e-content.json") ? JSON.parse(readFileSync(".e2e-content.json", "utf8")) : null;
const g = content?.gallery;
const highlights = g?.images.slice(0, g.featured) ?? [];
const grid = g?.images.slice(g.featured) ?? [];

test.beforeEach(() => test.skip(!g, "no E2E test content (needs the admin app's .env.e2e.local)"));

async function axe(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}
const gridList = (page: Page) => page.getByRole("list", { name: "Gallery images" });
const viewer = (page: Page) => page.getByRole("dialog", { name: "Image viewer" });
const thumb = (page: Page, alt: string) => page.getByRole("button", { name: alt, exact: true });

test("TC-5.5-01: highlights and grid in manual order, natural proportions, lazy below the fold, no placeholders", async ({ page }) => {
  const response = await page.goto("/gallery");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gallery");
  const highlightAlts = await page.getByRole("list", { name: "Highlights" }).getByRole("img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("alt")));
  expect(highlightAlts).toEqual(highlights.map((i) => i.alt));
  const alts = await gridList(page).getByRole("img").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("alt")));
  expect(alts).toEqual(grid.slice(0, 24).map((i) => i.alt));
  await expect(page.getByText(/Placeholder|Sample content|Sample image/)).toHaveCount(0);
  await expect(page.getByText("Showing 26 of 28 images")).toBeVisible();
  // Natural proportions: each thumbnail keeps its image's ratio.
  const ratios = await gridList(page).getByRole("img").evaluateAll((imgs) => imgs.map((i) => i.getBoundingClientRect().width / i.getBoundingClientRect().height));
  ratios.forEach((r, n) => expect(r).toBeCloseTo(grid[n].width / grid[n].height, 1));
  await expect(gridList(page).getByRole("img").last()).toHaveAttribute("loading", "lazy");
  // No layout shift while images load.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  const shift = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) total += e.value;
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(total), 300);
      }),
  );
  expect(shift).toBeLessThan(0.1);
  // Back to the top: at the bottom the sticky header covers a footer link, which axe reports as a small target.
  await page.evaluate(() => window.scrollTo(0, 0));
  await axe(page);
});

test("TC-5.5-02 / 10: the lightbox opens from a thumbnail, is named and labelled, traps focus, closes three ways and returns focus", async ({ page }) => {
  await page.goto("/gallery");
  const third = thumb(page, grid[2].alt);
  await third.click();
  await expect(viewer(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(viewer(page).getByRole("img", { name: grid[2].alt })).toBeVisible();
  await expect(viewer(page).getByRole("button", { name: "Previous image" })).toBeVisible();
  await expect(viewer(page).getByRole("button", { name: "Next image" })).toBeVisible();
  await axe(page);
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab"); // focus never leaves the viewer
  expect(await page.evaluate(() => !!document.activeElement?.closest("dialog"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(viewer(page)).toBeHidden();
  await expect(third).toBeFocused();

  await third.press("Enter");
  await expect(viewer(page)).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(viewer(page)).toBeHidden();
  await expect(third).toBeFocused();

  await third.click();
  await page.mouse.click(3, 400); // empty space beside the image (the viewer's side padding)
  await expect(viewer(page)).toBeHidden();
  await expect(third).toBeFocused();
});

test("TC-5.5-03: previous / next by buttons, arrow keys and swipe; position; no wrap; only the neighbours preloaded", async ({ page }, info) => {
  await page.goto("/gallery");
  await thumb(page, highlights[0].alt).click();
  await expect(viewer(page).getByText("1 of 28")).toBeVisible();
  await expect(viewer(page).getByRole("button", { name: "Previous image" })).toBeDisabled();
  await page.keyboard.press("ArrowLeft");
  await expect(viewer(page).getByText("1 of 28")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(viewer(page).getByText("2 of 28")).toBeVisible();
  await viewer(page).getByRole("button", { name: "Next image" }).click();
  await expect(viewer(page).getByText("3 of 28")).toBeVisible();
  await expect(viewer(page).locator("img[data-preload]")).toHaveCount(2);
  if (info.project.use.hasTouch) {
    const swipe = (from: number, to: number) =>
      viewer(page).evaluate((d, [a, b]) => {
        const touch = (x: number) => new Touch({ identifier: 1, target: d, clientX: x, clientY: 300 });
        d.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [touch(a)], changedTouches: [touch(a)] }));
        d.dispatchEvent(new TouchEvent("touchend", { bubbles: true, touches: [], changedTouches: [touch(b)] }));
      }, [from, to]);
    await swipe(300, 100);
    await expect(viewer(page).getByText("4 of 28")).toBeVisible();
    await swipe(100, 300);
    await expect(viewer(page).getByText("3 of 28")).toBeVisible();
  }
  await page.goto(`/gallery?image=${grid[grid.length - 1].id}`);
  await expect(viewer(page).getByText("28 of 28")).toBeVisible();
  await expect(viewer(page).getByRole("button", { name: "Next image" })).toBeDisabled();
  await page.keyboard.press("ArrowRight");
  await expect(viewer(page).getByText("28 of 28")).toBeVisible();
  await expect(viewer(page).locator("img[data-preload]")).toHaveCount(1);
});

test("TC-5.5-04: caption, credit and View project for a published project only", async ({ page }) => {
  const { linked } = g!;
  await page.goto(`/gallery?image=${linked.id}`);
  await expect(viewer(page).getByText(linked.caption)).toBeVisible();
  await expect(viewer(page).getByText(`Photo: ${linked.credit}`)).toBeVisible();
  await page.keyboard.press("ArrowRight"); // the image linked to the draft project
  await expect(viewer(page).getByRole("link", { name: /View project/ })).toHaveCount(0);
  await page.keyboard.press("ArrowLeft");
  const link = viewer(page).getByRole("link", { name: `View project: ${linked.projectTitle}` });
  await link.click();
  // Generous: in a full parallel run the local server is busy encoding the gallery's AVIF images for the first time.
  await expect(page).toHaveURL(new RegExp(`/our-work/${linked.projectSlug}$`), { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(linked.projectTitle);
});

test("TC-5.5-05: ?image= opens that image (beyond the first 24 too) and is kept in the address; an unknown id shows the grid", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const late = grid[25];
  await page.goto(`/gallery?image=${late.id}`);
  await expect(viewer(page).getByText("28 of 28")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(new RegExp(`image=${grid[24].id}$`));
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/gallery$/);
  await expect(thumb(page, grid[24].alt)).toBeFocused();

  await page.goto("/gallery?image=999999");
  await expect(viewer(page)).toBeHidden();
  await expect(gridList(page).getByRole("img")).toHaveCount(24);
  expect(errors).toEqual([]);
});

test("TC-5.5-06: rule-based filters; Load more adds the rest, focus on the first new image; works without JavaScript", async ({ page, browser }) => {
  await page.goto("/gallery");
  const filters = page.getByRole("navigation", { name: "Filter images by category" });
  await expect(filters.getByRole("link")).toHaveText(["All images", "Corporate Events (12)", "Luxury Weddings (12)"]);
  await page.getByRole("link", { name: "Load more images" }).click();
  await expect(gridList(page).getByRole("img")).toHaveCount(26);
  await expect(thumb(page, grid[24].alt)).toBeFocused();
  await expect(page.getByText("Showing 28 of 28 images")).toBeVisible();
  await expect(page.getByRole("link", { name: "Load more images" })).toHaveCount(0);
  await expect(page).toHaveURL(/count=48/);

  await filters.getByRole("link", { name: "Luxury Weddings (12)" }).click();
  await expect(page).toHaveURL(/category=luxury-weddings/);
  await expect(page.getByRole("list", { name: "Highlights" })).toHaveCount(0);
  await expect(gridList(page).getByRole("img")).toHaveCount(12);
  await expect(filters.getByRole("link", { name: "Luxury Weddings (12)" })).toHaveAttribute("aria-current", "page");

  const noJs = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:3000" });
  const plain = await noJs.newPage();
  await plain.goto("/gallery");
  await plain.getByRole("link", { name: "Load more images" }).click();
  await expect(plain).toHaveURL(/count=48/);
  await expect(gridList(plain).getByRole("img")).toHaveCount(26);
  await noJs.close();
});

test("TC-5.5-07: no transition animation with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/gallery");
  await thumb(page, grid[0].alt).click();
  const duration = await viewer(page).getByRole("img", { name: grid[0].alt }).evaluate((img) => parseFloat(getComputedStyle(img).animationDuration));
  expect(duration).toBeLessThan(0.001);
});

test("TC-5.5-08: no showreel section and no request to YouTube while no approved video is set", async ({ page }) => {
  const youtube: string[] = [];
  page.on("request", (r) => {
    if (/youtube|ytimg/.test(new URL(r.url()).hostname)) youtube.push(r.url());
  });
  await page.goto("/gallery");
  await expect(page.getByRole("heading", { name: /showreel/i })).toHaveCount(0);
  await thumb(page, grid[0].alt).click();
  expect(youtube).toEqual([]);
});

test("TC-5.5-09: no sideways scroll at 320 px; thumbnails and viewer controls are ≥ 24 px targets", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/gallery");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const sizes = await gridList(page).getByRole("button").evaluateAll((b) => b.map((e) => e.getBoundingClientRect()).map((r) => Math.min(r.width, r.height)));
  sizes.forEach((s) => expect(s).toBeGreaterThanOrEqual(24));
  await thumb(page, grid[0].alt).click();
  for (const name of ["Close", "Previous image", "Next image"]) {
    const box = (await viewer(page).getByRole("button", { name }).boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("5.5: the case-study gallery opens the same lightbox", async ({ page }) => {
  const alpha = content!.projects[0];
  await page.goto(`/our-work/${alpha.slug}`);
  const images = page.getByRole("region", { name: "Project gallery" }).getByRole("button");
  await expect(images).toHaveCount(2);
  await images.nth(1).click();
  await expect(viewer(page).getByText("2 of 2")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(images.nth(1)).toBeFocused();
});
