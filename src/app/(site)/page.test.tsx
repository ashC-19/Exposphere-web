import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { allReady, pageReady, type Readiness } from "@/content/navigation";
import { ContentUnavailableError, type ProjectCard } from "@/lib/work";
import { card } from "@/test/work-data";

vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://api.test");
const siteReadiness = vi.fn<() => Promise<Readiness>>();
const loadProjects = vi.fn<() => Promise<ProjectCard[]>>();
vi.mock("@/lib/readiness", () => ({ siteReadiness: () => siteReadiness() }));
vi.mock("@/lib/work", async (original) => ({ ...(await original<typeof import("@/lib/work")>()), loadProjects: () => loadProjects() }));
const { default: HomePage, metadata } = await import("./page");
const Home = async () => render(await HomePage());

beforeEach(() => {
  // Phase 2 state: Our Work not live, no projects.
  siteReadiness.mockResolvedValue(pageReady);
  loadProjects.mockResolvedValue([]);
});

describe("Homepage (2.2)", () => {
  it("TC-2.2-17: heading order h1 → h2 (About) → h2 (Services) → h3 cards", async () => {
    await Home();
    const levels = screen.getAllByRole("heading").map((h) => Number(h.tagName.slice(1)));
    expect(levels.slice(0, 3)).toEqual([1, 2, 2]);
    expect(levels.slice(3, 11)).toEqual(Array(8).fill(3));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  });

  it("TC-2.3-01: section order hero → About → Services → Differentiators → Trust → Final CTA", async () => {
    const { container } = await Home();
    const h = [...container.querySelectorAll("section")].map((s) => s.querySelector("h1, h2")?.textContent);
    expect(h).toEqual([
      "Creating Experiences That Move Businesses & People",
      "More Than Events. We Create Experiences.",
      "Experiences Designed Around Your Vision.",
      "Why Choose ExpoSphere?",
      "Trusted Relationships. Meaningful Experiences.",
      expect.any(String),
    ]);
  });

  it("TC-2.3-05: Discover Our Approach → /about#approach", async () => {
    await Home();
    expect(screen.getByRole("link", { name: /Discover Our Approach/ })).toHaveAttribute("href", "/about#approach");
  });

  it("TC-2.3-02/14: no portfolio links; final CTA buttons", async () => {
    const { container } = await Home();
    expect(container.querySelector('a[href^="/our-work"], a[href^="/gallery"]')).toBeNull();
    expect(screen.queryByText(/View All Projects/)).toBeNull();
    const last = [...container.querySelectorAll("section")].at(-1)!;
    expect(last).toHaveClass("bg-midnight");
    expect(last.querySelector('a[href="/contact"]')).toHaveTextContent("Discuss Your Event");
    expect(last.querySelector('a[href="/services"]')).toHaveTextContent("Explore Our Services");
  });

  it("TC-2.2-02/13: no Our Work link, no carousel controls", async () => {
    await Home();
    expect(screen.queryByRole("link", { name: /Our Work/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /next|previous|slide/i })).toBeNull();
  });

  it("TC-2.2-18: own title and description", () => {
    expect(metadata.title).toEqual({ absolute: "ExpoSphere · Where Every Moment Matters" });
    expect(String(metadata.description)).toMatch(/exhibitions/i);
  });

  // TC-5.6-03 / 02: once Our Work is live with a featured project
  describe("with Our Work live (5.6)", () => {
    const projects = [card("lead", "corporate-events", { featured: true }), card("b"), card("c")];
    beforeEach(() => {
      siteReadiness.mockResolvedValue(allReady);
      loadProjects.mockResolvedValue(projects);
    });

    it("places Featured Work between Services and Differentiators", async () => {
      const { container } = await Home();
      const h = [...container.querySelectorAll("section")].map((s) => s.querySelector("h1, h2")?.textContent);
      expect(h.slice(2, 5)).toEqual(["Experiences Designed Around Your Vision.", "Featured Work", "Why Choose ExpoSphere?"]);
      expect(screen.getByRole("link", { name: /View All Projects/ })).toHaveAttribute("href", "/our-work");
    });

    it("restores Explore Our Work in the hero and the final CTA", async () => {
      await Home();
      expect(screen.getAllByRole("link", { name: /Explore Our Work/ }).map((a) => a.getAttribute("href"))).toEqual(["/our-work", "/our-work"]);
    });

    it("still renders without Featured Work when the content API cannot be reached", async () => {
      loadProjects.mockRejectedValue(new ContentUnavailableError("http://api.test"));
      await Home();
      expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
      expect(screen.queryByRole("heading", { name: "Featured Work" })).toBeNull();
    });

    it("omits Featured Work without a featured project", async () => {
      loadProjects.mockResolvedValue(projects.map((p) => ({ ...p, featured: false })));
      await Home();
      expect(screen.queryByRole("heading", { name: "Featured Work" })).toBeNull();
    });
  });
});
