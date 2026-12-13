import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home, { metadata } from "./page";

describe("Homepage (2.2)", () => {
  it("TC-2.2-17: heading order h1 → h2 (About) → h2 (Services) → h3 cards", () => {
    render(<Home />);
    const levels = screen.getAllByRole("heading").map((h) => Number(h.tagName.slice(1)));
    expect(levels.slice(0, 3)).toEqual([1, 2, 2]);
    expect(levels.slice(3, 11)).toEqual(Array(8).fill(3));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  });

  it("TC-2.3-01: section order hero → About → Services → Differentiators → Trust → Final CTA", () => {
    const { container } = render(<Home />);
    const h = [...container.querySelectorAll("section")].map((s) => s.querySelector("h1, h2")?.textContent);
    expect(h).toEqual([
      "Your Vision. Our Expertise. Experiences That Matter.",
      "More Than Events. We Create Experiences.",
      "Experiences Designed Around Your Vision.",
      "Why Choose ExpoSphere?",
      "Trusted Relationships. Meaningful Experiences.",
      expect.any(String),
    ]);
  });

  it("TC-2.3-05: Discover Our Approach → /about#approach", () => {
    render(<Home />);
    expect(screen.getByRole("link", { name: /Discover Our Approach/ })).toHaveAttribute("href", "/about#approach");
  });

  it("TC-2.3-02/14: no portfolio links; final CTA buttons", () => {
    const { container } = render(<Home />);
    expect(container.querySelector('a[href^="/our-work"], a[href^="/gallery"]')).toBeNull();
    expect(screen.queryByText(/View All Projects/)).toBeNull();
    const last = [...container.querySelectorAll("section")].at(-1)!;
    expect(last).toHaveClass("bg-midnight");
    expect(last.querySelector('a[href="/contact"]')).toHaveTextContent("Discuss Your Event");
    expect(last.querySelector('a[href="/services"]')).toHaveTextContent("Explore Our Services");
  });

  it("TC-2.2-02/13: no Our Work link, no carousel controls", () => {
    render(<Home />);
    expect(screen.queryByRole("link", { name: /Our Work/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /next|previous|slide/i })).toBeNull();
  });

  it("TC-2.2-18: own title and description", () => {
    expect(metadata.title).toEqual({ absolute: "ExpoSphere · Where Every Moment Matters" });
    expect(String(metadata.description)).toMatch(/exhibitions/i);
  });
});
