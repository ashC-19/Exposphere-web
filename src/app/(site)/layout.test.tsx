import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { allReady, pageReady, type Readiness } from "@/content/navigation";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://api.test");
const siteReadiness = vi.fn<() => Promise<Readiness>>(async () => pageReady);
vi.mock("@/lib/readiness", () => ({ siteReadiness: () => siteReadiness() }));
vi.mock("@/lib/work", async (original) => ({ ...(await original<typeof import("@/lib/work")>()), loadProjects: async () => [] }));
const { default: Layout } = await import("./layout");
const { default: HomePage } = await import("./page");
const SiteLayout = async ({ children }: { children: React.ReactNode }) => render(await Layout({ children }));
beforeEach(() => siteReadiness.mockResolvedValue(pageReady));

describe("Public layout", () => {
  it("TC-2.1-01: skip link, header, main and footer in order", async () => {
    const { container } = await SiteLayout({ children: <p>content</p> });
    const order = [...container.querySelectorAll("a[href='#main'], header, main, footer")].map((el) => el.tagName);
    expect(order).toEqual(["A", "HEADER", "MAIN", "FOOTER"]);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });

  it("TC-2.1-02: first Tab stop is the skip link, which targets main", async () => {
    const user = userEvent.setup();
    await SiteLayout({ children: <p>content</p> });
    await user.tab();
    const skip = screen.getByRole("link", { name: "Skip to main content" });
    expect(skip).toHaveFocus();
    expect(skip).toHaveAttribute("href", "#main");
    expect(screen.getByRole("main")).toHaveAttribute("tabindex", "-1");
  });
});

describe("Temporary homepage hero (until 2.2)", () => {
  it("shows the approved headline as the only h1 on a dark section, without the backend check", async () => {
    render(await HomePage());
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveTextContent("Creating Experiences That Move Businesses & People");
    expect(h1.closest("[data-surface='dark']")).not.toBeNull();
    expect(screen.queryByText("Checking backend…")).toBeNull();
  });
});

// TC-5.6-01: Our Work and Gallery links follow the published-content counts
describe("Navigation from content counts (5.6)", () => {
  it("hides Our Work and Gallery below their thresholds and shows them in header and footer above", async () => {
    const { unmount } = await SiteLayout({ children: <p>content</p> });
    expect(screen.queryByRole("link", { name: "Our Work" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Gallery" })).toBeNull();
    unmount();
    siteReadiness.mockResolvedValue(allReady);
    await SiteLayout({ children: <p>content</p> });
    const header = screen.getByRole("banner");
    const footer = screen.getByRole("contentinfo");
    for (const area of [header, footer]) {
      expect(within(area).getAllByRole("link", { name: "Our Work" })[0]).toHaveAttribute("href", "/our-work");
      expect(within(area).getAllByRole("link", { name: "Gallery" })[0]).toHaveAttribute("href", "/gallery");
    }
  });
});
