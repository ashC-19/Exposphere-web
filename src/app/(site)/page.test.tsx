import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home, { metadata } from "./page";

describe("Homepage (2.2)", () => {
  it("TC-2.2-17: heading order h1 → h2 (About) → h2 (Services) → h3 cards", () => {
    render(<Home />);
    const levels = screen.getAllByRole("heading").map((h) => Number(h.tagName.slice(1)));
    expect(levels.slice(0, 3)).toEqual([1, 2, 2]);
    expect(levels.slice(3, 11)).toEqual(Array(8).fill(3));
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
