import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://api.test");
import { card } from "@/test/work-data";
import type { ProjectCard } from "@/lib/work";

const loadProjects = vi.fn<() => Promise<ProjectCard[]>>();
vi.mock("@/lib/work", async (original) => ({ ...(await original<typeof import("@/lib/work")>()), loadProjects: () => loadProjects() }));

const { default: OurWorkPage, metadata } = await import("./page");

const show = async (search: Record<string, string> = {}) =>
  render(await OurWorkPage({ searchParams: Promise.resolve(search) }));

const nine = [
  ...["a", "b", "c"].map((s) => card(s)),
  ...["d", "e", "f"].map((s) => card(s, "luxury-weddings")),
  card("g", "fashion-shows"),
  card("h", "sports-events"),
  card("i", "fashion-shows"),
];

describe("Our Work listing (5.4)", () => {
  beforeEach(() => loadProjects.mockReset());

  // TC-5.4-01
  it("shows the hero and published projects in manual order as image-led cards", async () => {
    loadProjects.mockResolvedValue([card("summit"), card("garden", "luxury-weddings"), card("launch", "brand-activations")]);
    await show();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Experiences We've Brought to Life.");
    const list = screen.getByRole("list", { name: "Projects" });
    const items = within(list).getAllByRole("listitem");
    expect(items.map((li) => within(li).getByRole("link").textContent)).toEqual(["Sample summit", "Sample garden", "Sample launch"]);
    const first = items[0];
    expect(within(first).getByRole("link")).toHaveAttribute("href", "/our-work/summit");
    expect(within(first).getByText("Corporate Events")).toBeInTheDocument();
    expect(within(first).getByText("Short description of summit.")).toBeInTheDocument();
    expect(within(first).getByRole("img", { name: "Cover of summit" })).toBeInTheDocument();
    expect(within(first).getByText("View Project")).toBeInTheDocument();
    expect(metadata).toMatchObject({ title: "Our Work" });
  });

  it("has the More Than Just an Event section and the two CTAs", async () => {
    loadProjects.mockResolvedValue([card("summit"), card("garden"), card("launch")]);
    await show();
    expect(screen.getByRole("heading", { name: "More Than Just an Event" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Discuss Your Event/ })[0]).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: /Explore Our Services/ })).toHaveAttribute("href", "/services");
  });

  // TC-5.4-02
  it("hides category filters below the threshold", async () => {
    loadProjects.mockResolvedValue(nine.slice(0, 8));
    await show({ category: "luxury-weddings" });
    expect(screen.queryByRole("navigation", { name: "Filter projects by category" })).toBeNull();
    expect(within(screen.getByRole("list", { name: "Projects" })).getAllByRole("listitem")).toHaveLength(8);
  });

  it("shows filters as links above the threshold; a category filters; an unknown one shows all", async () => {
    loadProjects.mockResolvedValue(nine);
    await show({ category: "luxury-weddings" });
    const filters = screen.getByRole("navigation", { name: "Filter projects by category" });
    expect(within(filters).getByRole("link", { name: "All projects" })).toHaveAttribute("href", "/our-work");
    const weddings = within(filters).getByRole("link", { name: "Luxury Weddings (3)" });
    expect(weddings).toHaveAttribute("href", "/our-work?category=luxury-weddings");
    expect(weddings).toHaveAttribute("aria-current", "page");
    expect(within(screen.getByRole("list", { name: "Projects" })).getAllByRole("listitem")).toHaveLength(3);
  });

  it("treats an unknown category as all projects", async () => {
    loadProjects.mockResolvedValue(nine);
    await show({ category: "nope" });
    expect(within(screen.getByRole("navigation", { name: "Filter projects by category" })).getByRole("link", { name: "All projects" }))
      .toHaveAttribute("aria-current", "page");
    expect(within(screen.getByRole("list", { name: "Projects" })).getAllByRole("listitem")).toHaveLength(9);
  });

  it("pages after 12 projects with links that keep the category", async () => {
    const many = Array.from({ length: 14 }, (_, i) => card(`p${i}`));
    loadProjects.mockResolvedValue(many);
    await show();
    const pager = screen.getByRole("navigation", { name: "Pages" });
    expect(within(pager).getByRole("link", { name: "Next page" })).toHaveAttribute("href", "/our-work?page=2");
    expect(within(pager).getByText("Page 1 of 2")).toBeInTheDocument();
    expect(within(screen.getByRole("list", { name: "Projects" })).getAllByRole("listitem")).toHaveLength(12);
  });

  // Q-5.0-3: no thin destination; the page goes live with 3 published projects.
  it("is a 404 until 3 projects are published", async () => {
    loadProjects.mockResolvedValue([card("summit"), card("garden")]);
    await expect(OurWorkPage({ searchParams: Promise.resolve({}) })).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
