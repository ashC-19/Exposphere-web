import { beforeEach, describe, expect, it, vi } from "vitest";
import { card, galleryImage } from "@/test/work-data";
import type { GalleryImage } from "./gallery";
import { ContentUnavailableError, type ProjectCard } from "./work";

const loadProjects = vi.fn<() => Promise<ProjectCard[]>>();
const loadGallery = vi.fn<() => Promise<GalleryImage[]>>();
vi.mock("./work", async (original) => ({ ...(await original<typeof import("./work")>()), loadProjects: () => loadProjects() }));
vi.mock("./gallery", async (original) => ({ ...(await original<typeof import("./gallery")>()), loadGallery: () => loadGallery() }));

const { siteReadiness } = await import("./readiness");
const images = (n: number) => Array.from({ length: n }, (_, i) => galleryImage(i + 1));

// TC-5.6-01: navigation follows the published-content counts (Q-5.0-3), not hard-coded flags
describe("siteReadiness (5.6)", () => {
  beforeEach(() => {
    loadProjects.mockReset();
    loadGallery.mockReset();
  });

  it("keeps the Phase 2 pages and hides Our Work and Gallery below their thresholds", async () => {
    loadProjects.mockResolvedValue([card("a"), card("b")]);
    loadGallery.mockResolvedValue(images(11));
    expect(await siteReadiness()).toEqual({ about: true, services: true, serviceDetails: true, ourWork: false, gallery: false, contact: true });
  });

  it("shows each one once its threshold is met", async () => {
    loadProjects.mockResolvedValue([card("a"), card("b"), card("c")]);
    loadGallery.mockResolvedValue(images(11));
    expect(await siteReadiness()).toMatchObject({ ourWork: true, gallery: false });
    loadProjects.mockResolvedValue([]);
    loadGallery.mockResolvedValue(images(12));
    expect(await siteReadiness()).toMatchObject({ ourWork: false, gallery: true });
  });

  // An unreachable backend (no last good copy, e.g. after a restart) must not break every page: links stay hidden.
  it("treats unreachable content as not live; other errors still surface", async () => {
    loadProjects.mockRejectedValue(new ContentUnavailableError("http://api.test"));
    loadGallery.mockRejectedValue(new ContentUnavailableError("http://api.test", "the Gallery page"));
    expect(await siteReadiness()).toMatchObject({ contact: true, ourWork: false, gallery: false });
    loadProjects.mockRejectedValue(new Error("bug"));
    await expect(siteReadiness()).rejects.toThrow("bug");
  });
});
