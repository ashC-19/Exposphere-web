import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { services } from "./services";

describe("service records (2.5)", () => {
  it("TC-2.5-02: 8 unique services", () => {
    expect(new Set(services.map((s) => s.slug)).size).toBe(8);
  });

  it("Q-2.5-1: card text is the live-site tagline, verbatim", () => {
    expect(services.map((s) => s.tagline)).toEqual([
      "Connecting Industries. Creating Opportunities.",
      "Creating Experiences That Drive Business Forward.",
      "Celebrating Love. Creating Timeless Memories.",
      "Bringing People Together Through Entertainment.",
      "Turning Brands into Experiences.",
      "Celebrating Culture. Bringing Communities Together.",
      "Where Creativity Meets the Runway.",
      "Inspiring Performance. Building Connections.",
    ]);
  });

  it("TC-2.5-06: every image exists, has alt text and is flagged as a placeholder", () => {
    for (const s of services) {
      expect(s.image.src).toBe(`/images/placeholder/services/${s.slug}.jpg`);
      expect(existsSync(join(process.cwd(), "public", s.image.src))).toBe(true);
      expect(s.image.alt.length).toBeGreaterThan(10);
      expect(s.image.alt).not.toMatch(/exposphere/i);
      expect(s.image.placeholder).toBe(true);
    }
  });
});
