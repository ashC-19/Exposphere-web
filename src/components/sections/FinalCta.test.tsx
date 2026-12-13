import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allReady } from "@/content/navigation";
import { FinalCta } from "./FinalCta";

describe("FinalCta (TC-2.4-07, shared with 2.3)", () => {
  it("Discuss Your Event → /contact and Explore Our Services → /services; never Our Work", () => {
    render(<FinalCta heading="Heading" text="Text" ready={allReady} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Heading");
    expect(screen.getByRole("link", { name: /Discuss Your Event/ })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: /Explore Our Services/ })).toHaveAttribute("href", "/services");
    expect(screen.queryByRole("link", { name: /Our Work/ })).toBeNull();
  });

  it("drops the secondary button when Services is not ready", () => {
    render(<FinalCta heading="Heading" text="Text" ready={{ ...allReady, services: false }} />);
    expect(screen.queryByRole("link", { name: /Explore Our Services/ })).toBeNull();
  });
});
