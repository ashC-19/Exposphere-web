import { describe, expect, it } from "vitest";
import { site } from "./site";
import { services } from "./services";
import { allReady, buildNav, ctaFor, isActive, pageReady } from "./navigation";

describe("site content (TC-2.1-20, TC-2.1-21)", () => {
  it("uses the approved contact data exactly", () => {
    expect(site.contact.email).toBe("info@exposphere.in");
    expect(site.contact.phoneDisplay).toBe("+91 75063 83386");
    expect(site.contact.phoneHref).toBe("tel:+917506383386");
    expect(site.contact.address).toBe("Shivlane, Versova, Andheri West, Mumbai-400061");
    expect(site.tagline).toBe("WHERE EVERY MOMENT MATTERS.");
    expect(site.legalName).toBe("ExpoSphere Events Private Limited");
  });

  it("lists the five social profiles from exposphere.in, without tracking parameters", () => {
    expect(site.social.map((s) => s.label)).toEqual(["LinkedIn", "Instagram", "X", "Facebook", "YouTube"]);
    for (const s of site.social) {
      const url = new URL(s.href);
      expect(url.protocol).toBe("https:");
      expect(url.search).toBe("");
    }
  });
});

describe("service catalogue (Q-2.6-1)", () => {
  it("has the 8 approved services with the approved slugs, in order", () => {
    expect(services.map((s) => s.slug)).toEqual([
      "exhibitions-trade-shows",
      "corporate-events",
      "luxury-weddings",
      "concerts-entertainment",
      "brand-activations",
      "festival-cultural-events",
      "fashion-shows",
      "sports-events",
    ]);
    expect(services[0].name).toBe("Exhibitions & Trade Shows");
  });
});

describe("navigation config (TC-2.1-04, X-6)", () => {
  it("never shows Our Work or Gallery in Phase 2, even when everything else is ready", () => {
    expect(pageReady.ourWork).toBe(false);
    expect(pageReady.gallery).toBe(false);
    const labels = buildNav({ ...allReady, ourWork: false, gallery: false }).map((i) => i.label);
    expect(labels).toEqual(["About Us", "Services", "Contact"]);
  });

  it("shows only destinations that exist", () => {
    const nav = buildNav({ ...allReady, about: false, services: false, serviceDetails: false });
    expect(nav.map((i) => i.label)).toEqual(["Our Work", "Gallery", "Contact"]);
  });

  it("gives Services its dropdown (All Services + 8) only when the detail pages exist", () => {
    const withDetails = buildNav(allReady).find((i) => i.label === "Services");
    expect(withDetails?.children?.map((c) => c.label)).toEqual(["All Services", ...services.map((s) => s.name)]);
    expect(withDetails?.children?.[1].href).toBe("/services/exhibitions-trade-shows");
    const withoutDetails = buildNav({ ...allReady, serviceDetails: false }).find((i) => i.label === "Services");
    expect(withoutDetails?.children).toBeUndefined();
  });

  it("shows the Discuss Your Event CTA only when the contact page exists", () => {
    expect(ctaFor(allReady)).toEqual({ label: "Discuss Your Event", href: "/contact" });
    expect(ctaFor({ ...allReady, contact: false })).toBeNull();
  });

  it("marks a section active on its own page and on its child pages", () => {
    expect(isActive("/about", "/about")).toBe(true);
    expect(isActive("/services/corporate-events", "/services")).toBe(true);
    expect(isActive("/servicesx", "/services")).toBe(false);
    expect(isActive("/", "/about")).toBe(false);
  });
});
