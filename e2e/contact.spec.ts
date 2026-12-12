import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Contact page (2.7)", () => {
  test("TC-2.1-11: inner page header is solid at the top", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByRole("banner")).toHaveAttribute("data-state", "solid");
    await expect(page).toHaveTitle("Discuss Your Event · ExpoSphere");
  });

  test("TC-2.7-16: ?service= preselects the service with a note", async ({ page }) => {
    await page.goto("/contact?service=corporate-events");
    await expect(page.getByLabel(/^Service/)).toHaveValue("corporate-events");
    await expect(page.getByText("You're enquiring about: Corporate Events")).toBeVisible();
  });

  test("TC-2.7-10: error summary takes focus and its links move focus to the field", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Send enquiry" }).click();
    const summary = page.getByRole("form", { name: "Enquiry form" }).getByRole("alert"); // Next.js adds its own route-announcer alert
    await expect(summary).toBeFocused();
    await summary.getByRole("link", { name: "Enter your full name" }).click();
    await expect(page.getByLabel(/^Full name/)).toBeFocused();
  });

  test("TC-2.7-18/24: keyboard-only completion shows the not-active notice and sends nothing", async ({ page }) => {
    await page.goto("/contact");
    // Next.js prefetches linked pages (GET ?_rsc=); what must never happen is the enquiry leaving the browser.
    const leaks: string[] = [];
    page.on("request", (r) => {
      const carriesData = [r.url(), r.postData() ?? ""].some((t) => /asha|company\.com|share more/i.test(decodeURIComponent(t)));
      if (r.method() !== "GET" || carriesData) leaks.push(`${r.method()} ${r.url()}`);
    });
    await page.getByRole("radio", { name: "General enquiry" }).focus();
    await expect(page.getByRole("radio", { name: "General enquiry" })).toBeFocused();
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    await expect(page.getByLabel(/^Full name/)).toBeFocused();
    await page.keyboard.type("Asha Rao");
    await page.keyboard.press("Tab");
    await page.keyboard.type("asha@company.com");
    await page.keyboard.press("Tab"); // phone
    await page.keyboard.press("Tab"); // organisation
    await page.keyboard.press("Tab");
    await expect(page.getByLabel(/How can we help\?/)).toBeFocused();
    await page.keyboard.type("Please share more about your services.");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Send enquiry" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByText(/Online enquiries are not active yet/)).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/\bsent\b|received|thank you|success/i);
    expect(leaks).toEqual([]);
  });

  test("TC-2.7-26: no overflow; inputs 48px; form before contact details on narrow screens", async ({ page }) => {
    await page.goto("/contact");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    expect((await page.getByLabel(/^Full name/).boundingBox())!.height).toBe(48);
    const form = (await page.getByRole("form", { name: "Enquiry form" }).boundingBox())!;
    const details = (await page.getByRole("region", { name: "Contact details" }).boundingBox())!;
    if (page.viewportSize()!.width < 1024) expect(form.y).toBeLessThan(details.y);
    else expect(details.x).toBeLessThan(form.x);
  });

  test("WCAG 2.4.11: a field focused from below is not hidden behind the sticky header", async ({ page }) => {
    await page.goto("/contact");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.getByLabel(/^Full name/).focus();
    const header = (await page.getByRole("banner").boundingBox())!;
    const field = (await page.getByLabel(/^Full name/).boundingBox())!;
    expect(field.y).toBeGreaterThanOrEqual(header.y + header.height);
  });

  test("axe: no WCAG 2.2 AA violations, including the error state", async ({ page }) => {
    await page.goto("/contact");
    const scan = () => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect((await scan()).violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    await page.getByRole("button", { name: "Send enquiry" }).click();
    expect((await scan()).violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});
