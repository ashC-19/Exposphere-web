import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { pageReady, type Readiness } from "@/content/navigation";

vi.mock("next/navigation", () => ({ usePathname: () => "/missing" }));
vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://api.test");
const siteReadiness = vi.fn<() => Promise<Readiness>>(async () => pageReady);
vi.mock("@/lib/readiness", () => ({ siteReadiness: () => siteReadiness() }));
const { default: NotFound } = await import("./not-found");

describe("Branded 404 page", () => {
  it("shows the site shell, a single h1 and links back", async () => {
    render(await NotFound());
    expect(siteReadiness).toHaveBeenCalled(); // the shell follows the content counts (5.6)
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Page not found");
    expect(screen.getByRole("link", { name: "Go to the homepage" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "View all services" })).toHaveAttribute("href", "/services");
    expect(screen.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/contact");
  });
});
