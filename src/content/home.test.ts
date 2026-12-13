import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { home } from "./home";

const publicFile = (src: string) => existsSync(join(process.cwd(), "public", src));

describe("homepage content (2.2)", () => {
  it("TC-2.2-01: approved hero headline, exactly", () => {
    expect(home.hero.headline).toBe("Your Vision. Our Expertise. Experiences That Matter.");
  });

  it("hero supporting line is the live-site text, verbatim", () => {
    expect(home.hero.text).toBe("Premium exhibitions, events, entertainment and business platforms designed to create measurable impact.");
    expect(home.hero.eyebrow.split(" · ")).toHaveLength(3);
  });

  it("TC-2.2-08: approved About heading; live-site paragraphs; no statistics", () => {
    expect(home.about.heading).toBe("More Than Events. We Create Experiences.");
    expect(home.about.paragraphs).toHaveLength(2);
    expect(home.about.paragraphs[0]).toMatch(/^ExpoSphere Events Private Limited is a Mumbai-based/);
    expect(home.about.paragraphs[1]).toMatch(/^We specialize in conceptualizing, planning, organizing, and executing premium events/);
    for (const p of home.about.paragraphs) expect(p).not.toMatch(/\d/);
  });

  it("services preview heading and CTA", () => {
    expect(home.services.heading).toBe("Experiences Designed Around Your Vision.");
    expect(home.services.ctaLabel).toBe("View All Services");
  });

  it("TC-2.2-03: images are local placeholders with generic alt text (never a work claim)", () => {
    for (const img of [home.hero.image, home.about.image]) {
      expect(img.placeholder).toBe(true);
      expect(publicFile(img.src)).toBe(true);
      expect(img.alt.length).toBeGreaterThan(10);
      expect(img.alt.toLowerCase()).not.toContain("exposphere");
    }
  });
});
