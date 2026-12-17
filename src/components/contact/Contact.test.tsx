import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allReady } from "@/content/navigation";
import { ContactClosing } from "./ContactClosing";
import { ContactDetails } from "./ContactDetails";

describe("ContactDetails (TC-2.7-01)", () => {
  it("shows the exact approved contact data, no WhatsApp, hours or map embed", () => {
    const { container } = render(<ContactDetails />);
    const section = screen.getByRole("region", { name: "Contact details" });
    expect(within(section).getByRole("link", { name: "info@exposphere.in" })).toHaveAttribute("href", "mailto:info@exposphere.in");
    expect(within(section).getByRole("link", { name: "+91 75063 83386" })).toHaveAttribute("href", "tel:+917506383386");
    expect(within(section).getByText("Shivlane, Versova, Andheri West, Mumbai-400061")).toBeInTheDocument();
    const maps = within(section).getByRole("link", { name: "Open in Google Maps" });
    expect(maps.getAttribute("href")).toMatch(/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
    expect(container.querySelector("iframe, script")).toBeNull();
    expect(container.textContent).not.toMatch(/whatsapp|hours/i);
  });
});

describe("ContactClosing (TC-2.7-02, X-6)", () => {
  it("links to the services overview while Our Work is not live", () => {
    const { unmount } = render(<ContactClosing ready={{ ...allReady, ourWork: false }} />);
    expect(screen.getByRole("link", { name: /Explore Our Services/ })).toHaveAttribute("href", "/services");
    expect(screen.queryByRole("link", { name: /Our Work/ })).toBeNull();
    unmount();
    const { container } = render(<ContactClosing ready={{ ...allReady, ourWork: false, services: false }} />);
    expect(container).toBeEmptyDOMElement();
  });

  // TC-5.6-02: "View Our Work" restored once Our Work is live (C-4)
  it("offers View Our Work once Our Work is live", () => {
    render(<ContactClosing ready={allReady} />);
    expect(screen.getByRole("link", { name: /View Our Work/ })).toHaveAttribute("href", "/our-work");
  });
});
