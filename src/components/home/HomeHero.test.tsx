import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allReady } from "@/content/navigation";
import { HomeHero } from "./HomeHero";

describe("HomeHero (2.2)", () => {
  it("TC-2.2-01/02: one h1, the label, supporting text and both CTAs", () => {
    render(<HomeHero ready={allReady} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Your Vision\. Our Expertise\. Experiences That Matter\.$/);
    expect(screen.getByText(/designed to create measurable impact\.$/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Discuss Your Event/ })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: /Explore Our Services/ })).toHaveAttribute("href", "/services");
    expect(screen.queryByRole("link", { name: /Our Work/ })).toBeNull();
  });

  it("hides the secondary CTA while Services is not ready", () => {
    render(<HomeHero ready={{ ...allReady, services: false }} />);
    expect(screen.queryByRole("link", { name: /Explore Our Services/ })).toBeNull();
  });

  it("TC-2.2-03/07: generic image alt; the scroll indicator is decorative", () => {
    const { container } = render(<HomeHero ready={allReady} />);
    expect(screen.getByRole("img", { name: /audience/i })).toBeInTheDocument();
    expect(container.querySelector("[data-scroll-indicator]")).toHaveAttribute("aria-hidden", "true");
  });
});
