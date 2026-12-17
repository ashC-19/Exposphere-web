import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://api.test");
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

import { card, galleryImage } from "@/test/work-data";
import type { GalleryImage } from "@/lib/gallery";
import type { ProjectCard } from "@/lib/work";

const loadGallery = vi.fn<(o?: { shownProjects?: ReadonlySet<string> }) => Promise<GalleryImage[]>>();
const loadProjects = vi.fn<() => Promise<ProjectCard[]>>();
vi.mock("@/lib/gallery", async (original) => ({ ...(await original<typeof import("@/lib/gallery")>()), loadGallery: (o: never) => loadGallery(o) }));
vi.mock("@/lib/work", async (original) => ({ ...(await original<typeof import("@/lib/work")>()), loadProjects: () => loadProjects() }));

const { default: GalleryPage, metadata } = await import("./page");
const show = async (search: Record<string, string> = {}) => render(await GalleryPage({ searchParams: Promise.resolve(search) }));
const many = (n: number, extra: (i: number) => Partial<GalleryImage> = () => ({})) => Array.from({ length: n }, (_, i) => galleryImage(i + 1, extra(i + 1)));
const grid = () => screen.getByRole("list", { name: "Gallery images" });

describe("Gallery page (5.5)", () => {
  beforeEach(() => {
    loadGallery.mockReset();
    loadProjects.mockReset();
    loadProjects.mockResolvedValue([card("a"), card("b"), card("c")]);
    window.history.replaceState(null, "", "/gallery");
  });

  it("is a 404 until 12 images are published (Q-5.0-3)", async () => {
    loadGallery.mockResolvedValue(many(11));
    await expect(GalleryPage({ searchParams: Promise.resolve({}) })).rejects.toThrow("NEXT_NOT_FOUND");
  });

  // TC-5.5-01
  it("shows the hero and the images in manual order with their natural proportions", async () => {
    loadGallery.mockResolvedValue(many(12));
    await show();
    expect(metadata).toMatchObject({ title: "Gallery" });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Gallery");
    const thumbs = within(grid()).getAllByRole("img");
    expect(thumbs.map((i) => i.getAttribute("alt"))).toEqual(many(12).map((i) => i.image.alt));
    expect(thumbs[1]).toHaveAttribute("width", "1600");
    expect(thumbs[1]).toHaveAttribute("height", String(900 + 2 * 300));
    expect(thumbs[1]).toHaveAttribute("loading", "lazy");
  });

  it("passes the case studies the site shows, so View project never points at a hidden page", async () => {
    loadGallery.mockResolvedValue(many(12));
    await show();
    expect([...(loadGallery.mock.calls[0][0]?.shownProjects ?? [])]).toEqual(["a", "b", "c"]);
    loadProjects.mockResolvedValue([card("a")]); // Our Work not live
    await show();
    expect([...(loadGallery.mock.calls[1][0]?.shownProjects ?? [])]).toEqual([]);
  });

  it("puts featured images in a highlights collection at the top", async () => {
    loadGallery.mockResolvedValue(many(13, (i) => ({ featured: i === 5 })));
    await show();
    const highlights = screen.getByRole("list", { name: "Highlights" });
    expect(within(highlights).getAllByRole("img").map((i) => i.getAttribute("alt"))).toEqual(["Gallery image 5"]);
    expect(within(grid()).queryByAltText("Gallery image 5")).toBeNull();
  });

  // TC-5.5-02 / 05
  it("opens the lightbox from a thumbnail, records ?image= and returns focus on close", async () => {
    loadGallery.mockResolvedValue(many(12));
    await show();
    const thumb = within(grid()).getAllByRole("button")[2];
    await userEvent.click(thumb);
    expect(screen.getByText("3 of 12")).toBeInTheDocument();
    expect(window.location.search).toBe("?image=3");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(window.location.search).toBe("");
    await act(async () => new Promise((r) => requestAnimationFrame(() => r())));
    expect(thumb).toHaveFocus();
  });

  it("opens ?image= directly; an unknown id shows the grid without an error", async () => {
    loadGallery.mockResolvedValue(many(30));
    await show({ image: "27" });
    expect(screen.getByText("27 of 30")).toBeInTheDocument();
    expect(within(grid()).getAllByRole("img")).toHaveLength(30); // the grid grows to include it
    document.body.innerHTML = "";
    await show({ image: "999" });
    expect(screen.queryByText(/^\d+ of 30$/)).toBeNull();
    expect(within(grid()).getAllByRole("img")).toHaveLength(24);
  });

  // TC-5.5-06
  it("shows 24, then Load more adds 24 and moves focus to the first new image (also a plain link)", async () => {
    loadGallery.mockResolvedValue(many(50));
    await show();
    expect(within(grid()).getAllByRole("img")).toHaveLength(24);
    const more = screen.getByRole("link", { name: "Load more images" });
    expect(more).toHaveAttribute("href", "/gallery?count=48");
    await userEvent.click(more);
    expect(within(grid()).getAllByRole("img")).toHaveLength(48);
    await act(async () => new Promise((r) => requestAnimationFrame(() => r())));
    expect(within(grid()).getAllByRole("button")[24]).toHaveFocus();
    expect(screen.getByText("Showing 48 of 50 images")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Load more images" })).toHaveAttribute("href", "/gallery?count=72");
  });

  it("serves ?count= without JavaScript and drops Load more when everything is shown", async () => {
    loadGallery.mockResolvedValue(many(50));
    await show({ count: "48" });
    expect(within(grid()).getAllByRole("img")).toHaveLength(48);
    document.body.innerHTML = "";
    await show({ count: "72" });
    expect(within(grid()).getAllByRole("img")).toHaveLength(50);
    expect(screen.queryByRole("link", { name: "Load more images" })).toBeNull();
    expect(screen.getByText("Showing 50 of 50 images")).toBeInTheDocument();
  });

  it("filters by the Our Work rule, as links", async () => {
    loadGallery.mockResolvedValue([...many(6), ...many(6).map((i) => ({ ...i, id: i.id + 100, category: "luxury-weddings" }))]);
    await show({ category: "luxury-weddings" });
    const nav = screen.getByRole("navigation", { name: "Filter images by category" });
    expect(within(nav).getByRole("link", { name: "Luxury Weddings (6)" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "All images" })).toHaveAttribute("href", "/gallery");
    expect(within(grid()).getAllByRole("img")).toHaveLength(6);
  });

  it("closes with Discuss Your Event and Explore Our Work (Explore Our Services while Our Work is not live)", async () => {
    loadGallery.mockResolvedValue(many(12));
    await show();
    expect(screen.getByRole("link", { name: /Discuss Your Event/ })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: /Explore Our Work/ })).toHaveAttribute("href", "/our-work");
    document.body.innerHTML = "";
    loadProjects.mockResolvedValue([]);
    await show();
    expect(screen.queryByRole("link", { name: /Explore Our Work/ })).toBeNull();
    expect(screen.getByRole("link", { name: /Explore Our Services/ })).toHaveAttribute("href", "/services");
  });

  // TC-5.5-08
  it("has no showreel section while no approved video is set", async () => {
    loadGallery.mockResolvedValue(many(12));
    await show();
    expect(screen.queryByRole("heading", { name: /showreel/i })).toBeNull();
    expect(document.querySelector("iframe")).toBeNull();
  });
});

describe("Gallery page: server → client boundary", () => {
  it("passes only serialisable props to the client browser (no functions)", async () => {
    const { GalleryBrowser } = await import("@/components/gallery/GalleryBrowser");
    loadGallery.mockResolvedValue(Array.from({ length: 12 }, (_, i) => galleryImage(i + 1)));
    loadProjects.mockResolvedValue([]);
    const tree = await GalleryPage({ searchParams: Promise.resolve({}) });
    const found: unknown[] = [];
    const walk = (node: unknown) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) return node.forEach(walk);
      const el = node as { type?: unknown; props?: Record<string, unknown> };
      if (el.type === GalleryBrowser) found.push(el.props);
      walk(el.props?.children);
    };
    walk(tree);
    expect(found).toHaveLength(1);
    for (const value of Object.values(found[0] as Record<string, unknown>)) expect(typeof value).not.toBe("function");
  });
});
