import { describe, expect, it } from "vitest";
import { detailServices, getService, hasDetailPage, relatedServices, services } from "./services";
import { allReady, buildNav } from "./navigation";

describe("service detail content (2.6)", () => {
  it("every service has the live-site overview and capabilities", () => {
    for (const s of services) {
      expect(s.overview?.length).toBeGreaterThan(100);
      expect(s.includes?.length).toBeGreaterThanOrEqual(3);
    }
    expect(getService("exhibitions-trade-shows")?.overview).toMatch(/^We conceptualise and organise large-scale exhibitions/);
    expect(getService("sports-events")?.includes?.[0]).toBe("Corporate Sports Tournaments");
  });

  it("TC-2.6-09: up to 3 related services, never itself, all valid", () => {
    for (const s of services) {
      const related = relatedServices(s);
      expect(related.length).toBeGreaterThan(0);
      expect(related.length).toBeLessThanOrEqual(3);
      expect(related.map((r) => r.slug)).not.toContain(s.slug);
    }
  });

  it("TC-2.6-06: minimum content rule — a record without an overview gets no page or nav link", () => {
    const thin = { ...services[0], slug: "thin", overview: undefined };
    expect(hasDetailPage(thin)).toBe(false);
    expect(hasDetailPage(services[0])).toBe(true);
    expect(detailServices([thin, services[1]]).map((s) => s.slug)).toEqual([services[1].slug]);
    expect(getService("does-not-exist")).toBeUndefined();
  });

  it("the Services dropdown lists only services that have a page", () => {
    const children = buildNav(allReady).find((i) => i.label === "Services")?.children ?? [];
    expect(children.length).toBe(1 + detailServices().length);
  });
});
