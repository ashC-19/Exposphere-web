import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allReady } from "@/content/navigation";
import { HomeHero } from "./HomeHero";

describe("HomeHero (2.2)", () => {
  it("TC-2.2-01/02: one h1, the label, supporting text and both CTAs", () => {
    render(<HomeHero ready={allReady} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Creating Experiences That Move Businesses & People$/);
    expect(screen.getByText(/designed to create measurable impact\.$/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Discuss Your Event/ })).toHaveAttribute("href", "/contact");
  });

  // TC-5.6-02: Explore Our Work restored once Our Work is live; Explore Our Services before (Q-2.2-1)
  it("offers Explore Our Work when Our Work is live, Explore Our Services before, nothing without either", () => {
    const { unmount } = render(<HomeHero ready={allReady} />);
    expect(screen.getByRole("link", { name: /Explore Our Work/ })).toHaveAttribute("href", "/our-work");
    expect(screen.queryByRole("link", { name: /Explore Our Services/ })).toBeNull();
    unmount();
    const second = render(<HomeHero ready={{ ...allReady, ourWork: false }} />);
    expect(screen.getByRole("link", { name: /Explore Our Services/ })).toHaveAttribute("href", "/services");
    expect(screen.queryByRole("link", { name: /Our Work/ })).toBeNull();
    second.unmount();
    render(<HomeHero ready={{ ...allReady, ourWork: false, services: false }} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("TC-2.2-03/07: generic image alt; the scroll indicator is decorative", () => {
    const { container } = render(<HomeHero ready={allReady} />);
    expect(screen.getByRole("img", { name: /audience/i })).toBeInTheDocument();
    expect(container.querySelector("[data-scroll-indicator]")).toHaveAttribute("aria-hidden", "true");
  });
});
