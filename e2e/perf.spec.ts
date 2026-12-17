import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// TC-2.8-19 / TC-5.7-05 (indicative, Q-2.8-4): LCP, CLS and total blocking time measured in Chromium on the local
// production build. Opt-in: E2E_PERF=1 npx playwright test e2e/perf.spec.ts --project=desktop. Real Lighthouse is a
// Phase 6 gate. With the E2E test content the Phase 5 pages (Our Work, a case study, Gallery) are measured too.
const content: { projects: { slug: string }[] } | null = existsSync(".e2e-content.json")
  ? JSON.parse(readFileSync(".e2e-content.json", "utf8"))
  : null;
const PAGES = [
  "/",
  "/services",
  "/services/corporate-events",
  "/contact",
  ...(content ? ["/our-work", `/our-work/${content.projects[0].slug}`, "/gallery"] : []),
];

async function measure(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{ lcp: number; cls: number; tbt: number; fcp: number }>((resolve) => {
        let lcp = 0;
        let cls = 0;
        let tbt = 0;
        new PerformanceObserver((l) => l.getEntries().forEach((e) => (lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((l) =>
          (l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]).forEach((e) => !e.hadRecentInput && (cls += e.value)),
        ).observe({ type: "layout-shift", buffered: true });
        new PerformanceObserver((l) => l.getEntries().forEach((e) => (tbt += Math.max(0, e.duration - 50)))).observe({ type: "longtask", buffered: true });
        setTimeout(() => {
          const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
          resolve({ lcp: Math.round(lcp), cls: Number(cls.toFixed(3)), tbt: Math.round(tbt), fcp: Math.round(fcp) });
        }, 4000);
      }),
  );
}

test("TC-2.8-19: indicative performance, mobile (4× CPU, slow 4G) and desktop", async ({ page, browserName }, info) => {
  test.skip(!process.env.E2E_PERF || browserName !== "chromium", "Opt-in, Chromium only");
  test.setTimeout(480_000);
  const results: Record<string, unknown>[] = [];
  for (const profile of ["mobile", "desktop"] as const) {
    for (const route of PAGES) {
      const context = await page.context().browser()!.newContext(
        profile === "mobile" ? { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 900 } },
      );
      const p = await context.newPage();
      const cdp = await context.newCDPSession(p);
      if (profile === "mobile") {
        await cdp.send("Network.enable");
        await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      }
      await p.goto(route, { waitUntil: "load" });
      results.push({ profile, route, ...(await measure(p)) });
      await context.close();
    }
  }
  writeFileSync(info.outputPath("perf.json"), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results));
  for (const r of results) expect(r.cls as number, `${r.profile} ${r.route}`).toBeLessThanOrEqual(0.1);
});
