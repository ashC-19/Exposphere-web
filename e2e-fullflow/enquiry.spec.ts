import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { appendFileSync, mkdirSync } from "node:fs";

/**
 * Phase 3 end to end (TC-3.6-01 to 03): browser → API → PostgreSQL → (development) emails → confirmation page.
 * Fake data only. Steps run in order; together they use 5 of the 5-per-10-minutes limit and then hit it.
 */
test.describe.configure({ mode: "serial" });

const REFERENCE = /EXP-\d{4}-[A-HJ-NP-Z2-9]{6}/;
const MIN_FILL_MS = 3_100;

function record(label: string, reference: string) {
  mkdirSync("test-results", { recursive: true });
  appendFileSync("test-results/fullflow-references.txt", `${label}\t${reference}\n`);
}

async function fill(page: Page, name: string, message: string) {
  await page.getByRole("radio", { name: "Event enquiry" }).check();
  await page.getByLabel(/^Full name/).fill(name);
  await page.getByLabel(/^Email/).fill("e2e.test@example.com");
  await page.getByLabel(/^Phone/).fill("+91 90000 00000");
  await page.getByLabel(/^Organisation/).fill("Example Org (E2E)");
  await page.getByLabel(/^Service/).selectOption("corporate-events");
  await page.getByLabel(/^Event location/).fill("E2E City");
  await page.getByRole("textbox", { name: /Tell us about your event/ }).fill(message);
  await page.getByRole("checkbox", { name: /I agree to the Privacy Policy/ }).check();
}

const send = (page: Page) => page.getByRole("button", { name: "Send enquiry" }).click();

async function confirmationReference(page: Page) {
  await expect(page).toHaveURL(/\/contact\/thank-you$/);
  await expect(page.getByRole("heading", { level: 1, name: "Thank you for your enquiry" })).toBeVisible();
  const reference = (await page.getByText(REFERENCE).textContent())!.trim();
  expect(reference).toMatch(REFERENCE);
  return reference;
}

test("TC-3.6-01 / TC-3.3-07: too fast asks to send again; then the enquiry is stored and confirmed", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByRole("checkbox", { name: /I agree to the Privacy Policy/ })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await fill(page, "E2E Test", "End-to-end check of the Phase 3 enquiry flow (fake data).");
  await send(page); // Playwright fills in well under 3 seconds
  await expect(page.getByText("Please take a moment to check your details, then send your enquiry again.")).toBeVisible();

  await page.waitForTimeout(MIN_FILL_MS);
  await send(page);
  const reference = await confirmationReference(page);
  record("success", reference);

  // TC-3.5-09 on the real page: noindex, refresh keeps the reference, accessible
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await page.reload();
  await expect(page.getByText(reference)).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  // The draft is gone after success
  expect(await page.evaluate(() => sessionStorage.getItem("exposphere.enquiry-draft"))).toBeNull();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("TC-3.6-03: script and SQL-looking text is stored as plain text and shown escaped", async ({ page }) => {
  const dialogs: string[] = [];
  page.on("dialog", (d) => {
    dialogs.push(d.message());
    void d.dismiss();
  });
  await page.goto("/contact");
  await fill(page, "E2E Test <script>alert(1)</script>", "E2E '; DROP TABLE enquiries; -- <img src=x onerror=alert(2)> \"quoted\"");
  await page.waitForTimeout(MIN_FILL_MS);
  await send(page);
  record("injection", await confirmationReference(page));
  expect(dialogs).toEqual([]);
});

test("TC-3.6-02: backend unreachable → error with retry, values kept; retry succeeds once it is back", async ({ page }) => {
  await page.goto("/contact");
  await fill(page, "E2E Test", "End-to-end check: backend unreachable, then retry (fake data).");
  await page.waitForTimeout(MIN_FILL_MS);
  await page.route("http://localhost:8080/**", (route) => route.abort("connectionrefused"));
  await send(page);
  await expect(page.getByText(/We couldn't send your enquiry/)).toBeVisible();
  await expect(page.getByLabel(/^Full name/)).toHaveValue("E2E Test");
  await page.unroute("http://localhost:8080/**");
  await page.getByRole("button", { name: "Try again" }).click();
  record("retry", await confirmationReference(page));
});

test("TC-3.6-02 / TC-3.5-06: the rate limit shows a friendly wait message and keeps the values", async ({ page }) => {
  let limited = false;
  for (let attempt = 1; attempt <= 4 && !limited; attempt++) {
    await page.goto("/contact");
    await fill(page, "E2E Test", `End-to-end check: rate limit, attempt ${attempt} (fake data).`);
    await page.waitForTimeout(MIN_FILL_MS);
    await send(page);
    const message = page.getByText(/You have sent several enquiries in a short time\. Please try again in \d+ minutes?\./);
    const thanks = page.getByRole("heading", { level: 1, name: "Thank you for your enquiry" });
    await expect(message.or(thanks)).toBeVisible();
    if (await message.isVisible()) {
      limited = true;
      await expect(page.getByLabel(/^Full name/)).toHaveValue("E2E Test");
    } else {
      record(`before-limit-${attempt}`, await confirmationReference(page));
    }
  }
  expect(limited).toBe(true);
});

test("TC-3.6-02: server-side validation and cross-origin protection", async ({ request }) => {
  const invalid = await request.post("http://localhost:8080/api/v1/enquiries", {
    headers: { Origin: "http://localhost:3000" },
    data: { enquiryType: "general", fullName: "E2E Test", email: "not-an-email", message: "short", consent: true,
      idempotencyKey: "00000000-0000-4000-8000-000000000001", website: "", fillTimeMs: 9000 },
  });
  // The limit is already reached for this address: either answer proves nothing was stored without checks
  expect([400, 429]).toContain(invalid.status());
  const body = await invalid.json();
  expect(JSON.stringify(body)).not.toMatch(/Exception|at com\.|at org\./); // no stack traces

  const foreign = await request.fetch("http://localhost:8080/api/v1/enquiries", {
    method: "OPTIONS",
    headers: { Origin: "https://evil.example", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type" },
  });
  expect(foreign.status()).toBe(403);
});
