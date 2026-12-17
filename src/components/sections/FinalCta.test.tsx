import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allReady } from "@/content/navigation";
import { FinalCta } from "./FinalCta";

describe("FinalCta (TC-2.4-07, shared with 2.3)", () => {
  it("Discuss Your Event → /contact and Explore Our Services → /services while Our Work is not live", () => {
    render(<FinalCta heading="Heading" text="Text" ready={{ ...allReady, ourWork: false }} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Heading");
    expect(screen.getByRole("link", { name: /Discuss Your Event/ })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: /Explore Our Services/ })).toHaveAttribute("href", "/services");
    expect(screen.queryByRole("link", { name: /Our Work/ })).toBeNull();
  });

  // TC-5.6-02
  it("Explore Our Work once Our Work is live", () => {
    render(<FinalCta heading="Heading" text="Text" ready={allReady} />);
    expect(screen.getByRole("link", { name: /Explore Our Work/ })).toHaveAttribute("href", "/our-work");
    expect(screen.queryByRole("link", { name: /Explore Our Services/ })).toBeNull();
  });

  it("drops the secondary button when neither page is ready", () => {
    render(<FinalCta heading="Heading" text="Text" ready={{ ...allReady, ourWork: false, services: false }} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("takes another second button (Gallery: Explore Our Work, 5.5)", () => {
    render(<FinalCta heading="Heading" text="Text" ready={allReady} secondary={{ href: "/our-work", label: "Explore Our Work" }} />);
    expect(screen.getByRole("link", { name: /Explore Our Work/ })).toHaveAttribute("href", "/our-work");
    expect(screen.queryByRole("link", { name: /Explore Our Services/ })).toBeNull();
  });
});
