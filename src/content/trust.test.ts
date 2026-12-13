import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { clientLogos, testimonials, trust } from "./trust";

const fictional = /^(Sample|Example) /;

describe("trust content (2.3)", () => {
  it("approved heading", () => {
    expect(trust.heading).toBe("Trusted Relationships. Meaningful Experiences.");
  });

  it("TC-2.3-07/15: 6 placeholder logos with fictional names, local SVGs with dimensions", () => {
    expect(clientLogos).toHaveLength(6);
    for (const logo of clientLogos) {
      expect(logo.placeholder).toBe(true);
      expect(logo.name).toMatch(fictional);
      expect(logo.category).toBe("client");
      expect(logo.width).toBeGreaterThan(0);
      expect(logo.height).toBeGreaterThan(0);
      const file = join(process.cwd(), "public", logo.src);
      expect(existsSync(file)).toBe(true);
      expect(readFileSync(file, "utf8")).not.toMatch(/<script|on\w+=/i);
    }
  });

  it("TC-2.3-07/09: 1 featured + 2 supporting placeholder testimonials, fictional people, no claims or figures", () => {
    expect(testimonials).toHaveLength(3);
    expect(testimonials.filter((t) => t.featured)).toHaveLength(1);
    for (const t of testimonials) {
      expect(t.placeholder).toBe(true);
      expect(t.person).toMatch(fictional);
      expect(t.organisation).toMatch(fictional);
      expect(t.quote).not.toMatch(/\d/);
      expect(t.quote.toLowerCase()).toContain("placeholder");
    }
  });
});
