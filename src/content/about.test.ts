import { describe, expect, it } from "vitest";
import { about } from "./about";
import { approachSteps, differentiators } from "./differentiators";

describe("About content (2.4)", () => {
  it("TC-2.4-01: approved hero heading (C-1)", () => {
    expect(about.hero.heading).toBe("Creating Experiences That Matter.");
  });

  it("introduction and vision are live-site text, verbatim; no invented mission, story, values or team", () => {
    expect(about.introduction.paragraphs[0]).toMatch(/^ExpoSphere Events Private Limited is a Mumbai-based/);
    expect(about.vision).toMatch(/^Our vision is to establish ExpoSphere as one of India's leading experiential events/);
    expect(about.mission).toBeUndefined();
    expect(about.story).toEqual([]);
    expect(about.values).toEqual([]);
    expect(about.team).toEqual([]);
  });

  it("TC-2.4-08: no figures, years or dates anywhere in the About copy", () => {
    expect(JSON.stringify({ ...about, introduction: { ...about.introduction, image: undefined } })).not.toMatch(/\d/);
  });

  it("TC-2.4-09: image is a placeholder with generic alt, never 'our team'", () => {
    expect(about.introduction.image.placeholder).toBe(true);
    expect(about.introduction.image.alt).not.toMatch(/our team|exposphere/i);
  });
});

describe("shared differentiators and approach (2.3 / 2.4)", () => {
  it("TC-2.3-04: four approved themes in order, each with an icon and description", () => {
    expect(differentiators.items.map((d) => d.title)).toEqual([
      "Creative Thinking",
      "Thoughtful Planning",
      "Seamless Coordination",
      "Attention to Detail",
    ]);
    for (const d of differentiators.items) {
      expect(d.icon).toBeTruthy();
      expect(d.description.length).toBeGreaterThan(10);
    }
    expect(differentiators.eyebrow).toBe("The ExpoSphere Difference.");
    expect(differentiators.heading).toBe("Why Choose ExpoSphere?");
  });

  it("TC-2.4-05: approach is the four spec stages in order", () => {
    expect(approachSteps.map((s) => s.title)).toEqual(["Understand", "Conceptualize", "Plan & Coordinate", "Execute"]);
  });
});
