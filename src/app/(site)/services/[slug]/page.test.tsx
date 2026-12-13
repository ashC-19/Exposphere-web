import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { services } from "@/content/services";
import ServicePage, { dynamicParams, generateMetadata, generateStaticParams } from "./page";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

const renderService = async (slug: string) => render(await ServicePage({ params: Promise.resolve({ slug }) }));

describe("Service detail page (2.6)", () => {
  it("TC-2.6-01: static params are the 8 slugs; unknown params are not rendered", async () => {
    expect((await generateStaticParams()).map((p) => p.slug)).toEqual(services.map((s) => s.slug));
    expect(dynamicParams).toBe(false);
  });

  it("TC-2.6-02: unknown slug calls notFound", async () => {
    await expect(ServicePage({ params: Promise.resolve({ slug: "nope" }) })).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("TC-2.6-03: h1 is the service name; hero image with alt; intro is the tagline", async () => {
    await renderService("corporate-events");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Corporate Events$/);
    expect(screen.getByRole("img", { name: "Audience seated at a conference session" })).toBeInTheDocument();
    const intro = screen.getByText("Creating Experiences That Drive Business Forward.");
    // Over a photo only the colours proven safe in contrast.test.ts are used (not slate-on-dark).
    expect(intro.className).toContain("text-ivory");
    expect(intro.className).not.toContain("slate-on-dark");
  });

  it("TC-2.6-04: breadcrumbs Home › Services › current", async () => {
    await renderService("corporate-events");
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/", "/services"]);
    expect(within(nav).getByText("Corporate Events")).toHaveAttribute("aria-current", "page");
  });

  it("TC-2.6-05: overview text and the capabilities list with decorative icons", async () => {
    await renderService("luxury-weddings");
    expect(screen.getByText(/We create extraordinary wedding experiences/)).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "What this can include" });
    const items = within(list).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Luxury & Destination Weddings");
    expect(items[0].querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("TC-2.6-07: Discuss This Service → /contact?service=<slug>, after the overview and at page end", async () => {
    await renderService("fashion-shows");
    const ctas = screen.getAllByRole("link", { name: /Discuss This Service/ });
    expect(ctas).toHaveLength(2);
    for (const a of ctas) expect(a).toHaveAttribute("href", "/contact?service=fashion-shows");
  });

  it("TC-2.6-09: related services section links up to 3 other services", async () => {
    await renderService("brand-activations");
    const region = screen.getByRole("region", { name: "Related services" });
    expect(within(region).getByRole("link", { name: "All services" })).toHaveAttribute("href", "/services");
    const links = within(region).getAllByRole("link").filter((a) => a.textContent !== "All services");
    expect(links.length).toBeGreaterThan(0);
    expect(links.length).toBeLessThanOrEqual(3);
    for (const a of links) expect(a.getAttribute("href")).toMatch(/^\/services\/(?!brand-activations)/);
  });

  it("TC-2.6-11: unique metadata from the record", async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ slug: "sports-events" }) });
    expect(meta.title).toBe("Sports Events");
    expect(String(meta.description)).toMatch(/^We organise dynamic sporting events/);
  });
});
