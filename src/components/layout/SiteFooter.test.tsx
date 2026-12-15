import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allReady as everything } from "@/content/navigation";

// Phase 2 end state: everything built except Our Work and Gallery (Phase 5).
const allReady = { ...everything, ourWork: false, gallery: false };
import { services } from "@/content/services";
import { SiteFooter } from "./SiteFooter";

const group = (name: string) => screen.getByRole("heading", { name }).closest("section")!;

describe("SiteFooter", () => {
  it("TC-2.1-19: groups, tagline, CTA and copyright", () => {
    render(<SiteFooter ready={allReady} />);
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveAttribute("data-surface", "dark");
    expect(within(group("Explore")).getAllByRole("link").map((a) => a.textContent)).toEqual([
      "About Us",
      "Services",
      "Contact",
    ]);
    expect(within(group("Services")).getAllByRole("link").map((a) => a.textContent)).toEqual(services.map((s) => s.name));
    expect(group("Get in Touch")).toBeInTheDocument();
    expect(group("Follow Us")).toBeInTheDocument();
    expect(screen.getByText("WHERE EVERY MOMENT MATTERS.")).toBeInTheDocument();
    expect(within(footer).getByRole("link", { name: /Discuss Your Event/ })).toHaveAttribute("href", "/contact");
    expect(screen.getByText(`© ${new Date().getFullYear()} ExpoSphere Events Private Limited`)).toBeInTheDocument();
  });

  it("TC-2.8-13: the footer logo is lazy (only the header logo is preloaded)", () => {
    const { container } = render(<SiteFooter ready={allReady} />);
    expect(container.querySelector('a[aria-label="ExpoSphere – home"] img')).toHaveAttribute("loading", "lazy");
  });

  it("TC-16-02: the footer shows the dark-background logo directly on navy (no ivory panel)", () => {
    const { container } = render(<SiteFooter ready={allReady} />);
    const logo = container.querySelector('a[aria-label="ExpoSphere – home"]')!;
    expect(decodeURIComponent(logo.querySelector("img")!.getAttribute("src")!)).toMatch(/logo-wordmark-dark\.png/);
    expect(logo.closest(".bg-ivory")).toBeNull();
  });

  it("TC-2.1-20: exact contact data, no WhatsApp or business hours", () => {
    render(<SiteFooter ready={allReady} />);
    const contact = group("Get in Touch");
    expect(within(contact).getByRole("link", { name: "info@exposphere.in" })).toHaveAttribute("href", "mailto:info@exposphere.in");
    expect(within(contact).getByRole("link", { name: "+91 75063 83386" })).toHaveAttribute("href", "tel:+917506383386");
    expect(within(contact).getByText("Shivlane, Versova, Andheri West, Mumbai-400061")).toBeInTheDocument();
    expect(screen.queryByText(/whatsapp/i)).toBeNull();
    expect(screen.queryByText(/hours/i)).toBeNull();
  });

  it("TC-2.1-21: five social links, same tab, with names", () => {
    render(<SiteFooter ready={allReady} />);
    const links = within(group("Follow Us")).getAllByRole("link");
    expect(links.map((a) => a.textContent)).toEqual(["LinkedIn", "Instagram", "X", "Facebook", "YouTube"]);
    for (const a of links) expect(a).not.toHaveAttribute("target");
  });

  it("TC-2.1-22: no legal links while those pages do not exist", () => {
    render(<SiteFooter ready={allReady} />);
    expect(screen.queryByRole("link", { name: /privacy|terms|cookie/i })).toBeNull();
  });

  it("hides links to pages that do not exist yet but keeps contact details and social links", () => {
    render(<SiteFooter ready={{ ...allReady, about: false, services: false, serviceDetails: false, contact: false }} />);
    expect(screen.queryByRole("heading", { name: "Explore" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Services" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Discuss Your Event/ })).toBeNull();
    expect(group("Get in Touch")).toBeInTheDocument();
    expect(within(group("Follow Us")).getAllByRole("link")).toHaveLength(5);
  });

  it("TC-3.5-07: legal links appear only once the legal pages are published (with the enquiry switch)", () => {
    const { unmount } = render(<SiteFooter ready={allReady} legalLinks={false} />);
    expect(screen.queryByRole("link", { name: "Privacy Policy" })).toBeNull();
    unmount();
    render(<SiteFooter ready={allReady} legalLinks />);
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
    expect(screen.getByRole("link", { name: "Terms of Use" })).toHaveAttribute("href", "/terms");
  });
});
