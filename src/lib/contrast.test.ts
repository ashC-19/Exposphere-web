import { describe, expect, it } from "vitest";
import { composite, contrastRatio } from "./contrast";
import { HERO_FADE_MIN_ALPHA, HERO_OVERLAY_ALPHA, HERO_TEXT_COLORS, HERO_TOP_SCRIM_ALPHA } from "@/components/ui/HeroMedia";

describe("contrast helpers", () => {
  it("matches the WCAG reference values", () => {
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 1);
    expect(contrastRatio("#FFFFFF", "#FFFFFF")).toBeCloseTo(1, 5);
    expect(composite("#000000", 0.5, "#FFFFFF")).toBe("#808080");
  });
});

describe("hero text over a photo (TC-2.2-04, TC-2.6-03)", () => {
  // Worst case: the navy overlay over a pure white pixel of the photo.
  const worst = composite("#101B2D", HERO_OVERLAY_ALPHA, "#FFFFFF");

  it("every hero text colour reaches 4.5:1 even over a white pixel", () => {
    for (const color of HERO_TEXT_COLORS) expect(contrastRatio(color, worst)).toBeGreaterThanOrEqual(4.5);
  });

  it("slate-on-dark would not be safe there, so it is never used on hero photos", () => {
    expect(contrastRatio("#AEB5C2", worst)).toBeLessThan(4.5);
    expect(HERO_TEXT_COLORS).not.toContain("#AEB5C2");
  });
});

describe("transparent homepage header over the hero photo (TC-16-05)", () => {
  // Header text sits under the top scrim; on desktop the weakest overlay below it is the fade's right edge.
  const combined = 1 - (1 - HERO_TOP_SCRIM_ALPHA) * (1 - HERO_FADE_MIN_ALPHA);
  const worst = composite("#101B2D", combined, "#FFFFFF");

  it("white header text and icons reach 4.5:1 even over a white pixel", () => {
    expect(contrastRatio("#FFFFFF", worst)).toBeGreaterThanOrEqual(4.5);
  });

  it("without the scrim the desktop fade edge alone would fail", () => {
    expect(contrastRatio("#FFFFFF", composite("#101B2D", HERO_FADE_MIN_ALPHA, "#FFFFFF"))).toBeLessThan(4.5);
  });
});
