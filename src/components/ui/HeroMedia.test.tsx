import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroMedia } from "./HeroMedia";

const image = { src: "/images/placeholder/home-hero.jpg", alt: "Sample", placeholder: true };

describe("HeroMedia sample badge (Batch 16)", () => {
  it("sits top-left normally", () => {
    render(<HeroMedia image={image} />);
    expect(screen.getByText("Sample image").className).toMatch(/\btop-3\b/);
  });

  it("moves to the bottom-left under a transparent header, so it never overlaps the logo", () => {
    render(<HeroMedia image={image} topScrim />);
    const badge = screen.getByText("Sample image");
    expect(badge.className).toMatch(/\bbottom-3\b/);
    expect(badge.className).not.toMatch(/\btop-3\b/);
  });
});
