import userEvent from "@testing-library/user-event";
import { act, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://api.test");
import { card, detail } from "@/test/work-data";
import type { ProjectCard, ProjectDetail } from "@/lib/work";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));
const loadProjects = vi.fn<() => Promise<ProjectCard[]>>();
const loadProject = vi.fn<(slug: string) => Promise<ProjectDetail | null>>();
vi.mock("@/lib/work", async (original) => ({
  ...(await original<typeof import("@/lib/work")>()),
  loadProjects: () => loadProjects(),
  loadProject: (slug: string) => loadProject(slug),
}));

const page = await import("./page");
const show = async (slug = "summit") => render(await page.default({ params: Promise.resolve({ slug }) }));

describe("Case-study page (5.4)", () => {
  beforeEach(() => {
    loadProject.mockReset();
    loadProjects.mockReset();
    // The list this build shows: garden before summit, nothing after.
    loadProjects.mockResolvedValue([card("garden", "luxury-weddings", { title: "Sample Garden Wedding" }), card("summit"), card("zeta")]);
  });

  it("is a 404 while Our Work is not live (fewer than 3 published projects, Q-5.0-3)", async () => {
    loadProjects.mockResolvedValue([card("summit"), card("garden")]);
    loadProject.mockResolvedValue(detail());
    expect(await page.generateStaticParams()).toEqual([]);
    await expect(page.default({ params: Promise.resolve({ slug: "summit" }) })).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("is generated for every published project and refreshed every 5 minutes; new ones render on request", async () => {
    expect(await page.generateStaticParams()).toEqual([{ slug: "garden" }, { slug: "summit" }, { slug: "zeta" }]);
    expect(page.revalidate).toBe(300);
    expect("dynamicParams" in page ? page.dynamicParams : true).toBe(true);
  });

  // TC-5.4-05
  it("sends unknown or unpublished projects to the 404 page", async () => {
    loadProject.mockResolvedValue(null);
    await expect(page.default({ params: Promise.resolve({ slug: "draft-one" }) })).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("uses the SEO fields, falling back to the title and short description", async () => {
    loadProject.mockResolvedValue(detail({ seoTitle: "Summit case study", seoDescription: undefined }));
    const meta = await page.generateMetadata({ params: Promise.resolve({ slug: "summit" }) });
    expect(meta.title).toBe("Summit case study");
    expect(meta.description).toBe("Short description of summit.");
    expect(meta.alternates?.canonical).toBe("/our-work/summit");
  });

  // TC-5.4-03
  it("shows the hero, the filled snapshot facts and each filled section once", async () => {
    loadProject.mockResolvedValue(detail());
    await show();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sample Leadership Summit");
    expect(screen.getByRole("img", { name: "Cover of summit" })).toBeInTheDocument();
    const facts = screen.getByRole("region", { name: "Project snapshot" });
    expect(within(facts).getAllByRole("term").map((t) => t.textContent)).toEqual(["Category", "Client", "Location", "Date"]);
    expect(within(facts).getByText("February 2026")).toBeInTheDocument();
    const h2 = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(h2.filter((t) => ["Overview", "The Challenge", "Our Approach", "Execution", "The Outcome"].includes(t ?? ""))).toEqual([
      "Overview",
      "The Challenge",
      "Our Approach",
    ]);
    expect(screen.getByText("A second paragraph.")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "The Challenge" })).toBeInTheDocument();
    expect(screen.getByText("<b>Our approach</b> in plain text.")).toBeInTheDocument();
    expect(document.querySelector("b")).toBeNull();
  });

  it("shows the editorial gallery with captions", async () => {
    loadProject.mockResolvedValue(detail());
    await show();
    const gallery = screen.getByRole("region", { name: "Project gallery" });
    expect(within(gallery).getAllByRole("img").map((i) => i.getAttribute("alt"))).toEqual(["Stage from the back of the hall", "Speaker at a lectern"]);
    expect(within(gallery).getByText("Main stage")).toBeInTheDocument();
  });

  // 5.5: the case-study gallery shares the lightbox
  it("opens a gallery image in the lightbox and returns focus to it", async () => {
    loadProject.mockResolvedValue(detail());
    await show();
    const gallery = screen.getByRole("region", { name: "Project gallery" });
    const second = within(gallery).getByRole("button", { name: "Speaker at a lectern" });
    await userEvent.click(second);
    expect(screen.getByText("2 of 2")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await act(async () => new Promise((r) => requestAnimationFrame(() => r())));
    expect(second).toHaveFocus();
  });

  // TC-5.4-04
  it("links breadcrumbs, Back to Our Work, previous / next, related services and projects", async () => {
    loadProject.mockResolvedValue(detail());
    await show();
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(crumbs).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/", "/our-work"]);
    expect(screen.getByRole("link", { name: /Back to Our Work/ })).toHaveAttribute("href", "/our-work");
    const pager = screen.getByRole("navigation", { name: "More projects" });
    expect(within(pager).getByRole("link", { name: /Previous project.*Sample Garden Wedding/ })).toHaveAttribute("href", "/our-work/garden");
    expect(within(pager).getByRole("link", { name: /Next project.*Sample zeta/ })).toHaveAttribute("href", "/our-work/zeta");
  });

  it("takes previous / next from the shown list, not from the backend (placeholders are hidden in production)", async () => {
    loadProject.mockResolvedValue(detail({ previous: { slug: "sample-hidden", title: "Hidden" }, next: { slug: "sample-hidden-2", title: "Hidden 2" } }));
    await show();
    const pager = screen.getByRole("navigation", { name: "More projects" });
    expect(within(pager).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/our-work/garden", "/our-work/zeta"]);
    expect(screen.getByRole("link", { name: "Brand Activations" })).toHaveAttribute("href", "/services/brand-activations");
    expect(within(screen.getByRole("list", { name: "Related projects" })).getByRole("link", { name: "Sample launch" }))
      .toHaveAttribute("href", "/our-work/launch");
  });

  it("carries the project into Discuss Your Event", async () => {
    loadProject.mockResolvedValue(detail());
    await show();
    for (const link of screen.getAllByRole("link", { name: /Discuss Your Event/ })) {
      expect(link).toHaveAttribute("href", "/contact?service=corporate-events&project=summit");
    }
  });

  it("omits empty optional parts", async () => {
    // Not yet in the (cached) list, so no neighbours to link.
    loadProjects.mockResolvedValue([card("x0"), card("x1"), card("x2")]);
    loadProject.mockResolvedValue(detail({ images: [], services: [], related: [], clientName: undefined, location: undefined, eventDate: undefined }));
    await show();
    expect(screen.queryByRole("region", { name: "Project gallery" })).toBeNull();
    expect(screen.queryByRole("list", { name: "Related projects" })).toBeNull();
    expect(screen.queryByRole("navigation", { name: "More projects" })).toBeNull();
    expect(within(screen.getByRole("region", { name: "Project snapshot" })).getAllByRole("term")).toHaveLength(1);
    // TC-5.6-04: the category's service is always linked
    expect(within(screen.getByRole("list", { name: "Services involved" })).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      "/services/corporate-events",
    ]);
  });

  it("lists the category's service first among the services involved, once", async () => {
    loadProject.mockResolvedValue(detail({ services: ["brand-activations", "corporate-events"] }));
    await show();
    expect(within(screen.getByRole("list", { name: "Services involved" })).getAllByRole("link").map((a) => a.textContent)).toEqual([
      "Corporate Events",
      "Brand Activations",
    ]);
  });
});
