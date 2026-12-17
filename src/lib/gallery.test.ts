import { beforeEach, describe, expect, it, vi } from "vitest";
import { forgetLastGood } from "./work";
import {
  galleryFilters,
  galleryLive,
  galleryMinImages,
  GALLERY_MIN_IMAGES,
  GALLERY_STEP,
  loadGallery,
  selectGalleryCategory,
  shownCount,
  type GalleryImage,
} from "./gallery";

const item = (id: number, category: string | undefined = "corporate-events", extra: Partial<GalleryImage> = {}): GalleryImage => ({
  id,
  image: { url: `/media/${id}.jpg`, width: 1600, height: 1000 + id, alt: `Alt ${id}` },
  category,
  featured: false,
  placeholder: false,
  ...extra,
});
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const base = "http://api.test";

describe("Gallery content (5.5)", () => {
  beforeEach(() => forgetLastGood());

  it("reads published images in manual order with the 5-minute refresh; placeholders dropped in production", async () => {
    const fetchImpl = vi.fn(async () => json({ respBody: [item(1), item(2, undefined, { placeholder: true })] }));
    expect((await loadGallery({ baseUrl: base, fetchImpl, env: "development" })).map((i) => i.id)).toEqual([1, 2]);
    expect(fetchImpl).toHaveBeenCalledWith("http://api.test/api/v1/gallery?page=0&size=100", expect.objectContaining({ next: { revalidate: 300 } }));
    expect((await loadGallery({ baseUrl: base, fetchImpl, env: "production" })).map((i) => i.id)).toEqual([1]);
  });

  // TC-5.5-04: "View project" only for a case study the site shows
  it("keeps a project link only for a shown case study", async () => {
    const fetchImpl = vi.fn(async () =>
      json({ respBody: [item(1, "corporate-events", { project: { slug: "sample-x", title: "X" } }), item(2, "corporate-events", { project: { slug: "real", title: "Real" } })] }),
    );
    const images = await loadGallery({ baseUrl: base, fetchImpl, env: "production", shownProjects: new Set(["real"]) });
    expect(images.map((i) => i.project?.slug)).toEqual([undefined, "real"]);
  });

  it("keeps the last good list when the backend fails; a clear error with none", async () => {
    const down = vi.fn(async () => json({}, 503));
    await expect(loadGallery({ baseUrl: base, fetchImpl: down, env: "development" })).rejects.toThrow("could not be reached");
    await loadGallery({ baseUrl: base, fetchImpl: vi.fn(async () => json({ respBody: [item(1)] })), env: "development" });
    expect(await loadGallery({ baseUrl: base, fetchImpl: down, env: "development" })).toHaveLength(1);
  });

  // Q-5.0-3
  it("is live from 12 published images", () => {
    expect(GALLERY_MIN_IMAGES).toBe(12);
    expect(galleryLive(Array.from({ length: 11 }, (_, i) => item(i)))).toBe(false);
    expect(galleryLive(Array.from({ length: 12 }, (_, i) => item(i)))).toBe(true);
  });

  it("takes the threshold from GALLERY_MIN_IMAGES (a setting, Q-5.0-3)", () => {
    expect(galleryMinImages(undefined)).toBe(12);
    expect(galleryMinImages("20")).toBe(20);
    vi.stubEnv("GALLERY_MIN_IMAGES", "1");
    expect(galleryLive([item(1)])).toBe(true);
    vi.unstubAllEnvs();
    expect(() => galleryMinImages("many")).toThrow("GALLERY_MIN_IMAGES must be a whole number of 1 or more");
  });

  // TC-5.5-06 (Q-5.4-1 counted on images)
  it("shows filters by the Our Work rule, counted on images; images without a category count only in All", () => {
    const some = [...[1, 2, 3].map((i) => item(i)), ...[4, 5, 6].map((i) => item(i, "luxury-weddings")), item(7, undefined), item(8, undefined)];
    expect(galleryFilters(some)).toEqual([]);
    const enough = [...some, item(9, "fashion-shows")];
    expect(galleryFilters(enough).map((f) => f.slug)).toEqual(["corporate-events", "luxury-weddings", "fashion-shows"]);
    expect(selectGalleryCategory(enough, "luxury-weddings").images.map((i) => i.id)).toEqual([4, 5, 6]);
    expect(selectGalleryCategory(enough, "nope")).toEqual({ category: null, images: enough });
  });

  it("shows 24 at first and 24 more per step; bad values fall back", () => {
    expect(GALLERY_STEP).toBe(24);
    expect(shownCount(undefined, 60)).toBe(24);
    expect(shownCount("48", 60)).toBe(48);
    expect(shownCount("50", 60)).toBe(48);
    expect(shownCount("999", 60)).toBe(60);
    expect(shownCount("x", 60)).toBe(24);
    expect(shownCount("0", 10)).toBe(10);
  });
});
