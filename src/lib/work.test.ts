import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ContentUnavailableError,
  filterCategories,
  forgetLastGood,
  loadPreview,
  loadProject,
  loadProjects,
  mediaUrl,
  neighbours,
  featuredWork,
  loadServiceProjects,
  ourWorkLive,
  ourWorkMinProjects,
  OUR_WORK_MIN_PROJECTS,
  paginate,
  REVALIDATE_SECONDS,
  selectCategory,
  snapshot,
  textBlocks,
  type ProjectCard,
} from "./work";

const card = (slug: string, category = "corporate-events", extra: Partial<ProjectCard> = {}): ProjectCard => ({
  slug, title: `Title ${slug}`, category, shortDescription: "Short.", featured: false, placeholder: false,
  cover: { url: `/media/${slug}.jpg`, width: 1600, height: 1200, alt: `Alt ${slug}` }, ...extra,
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const base = "http://api.test";

describe("Our Work content (5.4)", () => {
  beforeEach(() => forgetLastGood());

  it("reads all published projects with a 5-minute refresh and drops placeholders in production", async () => {
    const fetchImpl = vi.fn(async () => json({ respBody: [card("a"), card("b", "luxury-weddings", { placeholder: true })] }));
    const dev = await loadProjects({ baseUrl: base, fetchImpl, env: "development" });
    expect(dev.map((p) => p.slug)).toEqual(["a", "b"]);
    expect(fetchImpl).toHaveBeenCalledWith("http://api.test/api/v1/projects?page=0&size=100",
      expect.objectContaining({ next: { revalidate: REVALIDATE_SECONDS } }));
    expect(REVALIDATE_SECONDS).toBe(300);
    const prod = await loadProjects({ baseUrl: base, fetchImpl, env: "production" });
    expect(prod.map((p) => p.slug)).toEqual(["a"]);
  });

  it("reads further pages until a short page", async () => {
    const full = Array.from({ length: 100 }, (_, i) => card(`p${i}`));
    const fetchImpl = vi.fn().mockResolvedValueOnce(json({ respBody: full })).mockResolvedValueOnce(json({ respBody: [card("last")] }));
    expect(await loadProjects({ baseUrl: base, fetchImpl, env: "development" })).toHaveLength(101);
    expect(fetchImpl).toHaveBeenLastCalledWith("http://api.test/api/v1/projects?page=1&size=100", expect.anything());
  });

  // TC-5.4-06
  it("keeps serving the last good list when the backend fails, and fails clearly when there is none", async () => {
    const down = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(loadProjects({ baseUrl: base, fetchImpl: down, env: "development" })).rejects.toThrow(ContentUnavailableError);
    await expect(loadProjects({ baseUrl: base, fetchImpl: down, env: "development" })).rejects.toThrow(
      "The content API (http://api.test) could not be reached for the Our Work pages.",
    );
    await loadProjects({ baseUrl: base, fetchImpl: vi.fn(async () => json({ respBody: [card("a")] })), env: "development" });
    expect((await loadProjects({ baseUrl: base, fetchImpl: down, env: "development" })).map((p) => p.slug)).toEqual(["a"]);
    const broken = vi.fn(async () => json({ errors: [] }, 500));
    expect(await loadProjects({ baseUrl: base, fetchImpl: broken, env: "development" })).toHaveLength(1);
  });

  it("reads one project: 404 and bad slugs are null, placeholders are null in production, failures fall back", async () => {
    const detail = { ...card("a"), images: [], services: [], related: [] };
    const ok = vi.fn(async () => json({ respBody: [detail] }));
    expect((await loadProject("a", { baseUrl: base, fetchImpl: ok, env: "development" }))?.slug).toBe("a");
    expect(ok).toHaveBeenCalledWith("http://api.test/api/v1/projects/a", expect.objectContaining({ next: { revalidate: 300 } }));
    expect(await loadProject("a", { baseUrl: base, fetchImpl: vi.fn(async () => json({}, 404)), env: "development" })).toBeNull();
    const never = vi.fn();
    expect(await loadProject("../admin", { baseUrl: base, fetchImpl: never, env: "development" })).toBeNull();
    expect(await loadProject("A B", { baseUrl: base, fetchImpl: never, env: "development" })).toBeNull();
    expect(never).not.toHaveBeenCalled();
    const sample = vi.fn(async () => json({ respBody: [{ ...detail, placeholder: true }] }));
    expect(await loadProject("a", { baseUrl: base, fetchImpl: sample, env: "production" })).toBeNull();
    const down = vi.fn(async () => json({}, 503));
    expect((await loadProject("a", { baseUrl: base, fetchImpl: down, env: "development" }))?.slug).toBe("a");
    await expect(loadProject("b", { baseUrl: base, fetchImpl: down, env: "development" })).rejects.toThrow(ContentUnavailableError);
  });

  it("reads a preview without caching; an invalid token is null", async () => {
    const detail = { ...card("a"), images: [], services: [], related: [] };
    const ok = vi.fn(async () => json({ respBody: [detail] }));
    expect((await loadPreview("a", "t.k", { baseUrl: base, fetchImpl: ok }))?.slug).toBe("a");
    expect(ok).toHaveBeenCalledWith("http://api.test/api/v1/preview/projects/a?token=t.k", expect.objectContaining({ cache: "no-store" }));
    expect(await loadPreview("a", "bad", { baseUrl: base, fetchImpl: vi.fn(async () => json({}, 404)) })).toBeNull();
    expect(await loadPreview("a", "", { baseUrl: base, fetchImpl: ok })).toBeNull();
  });

  it("makes media addresses absolute on the API origin", () => {
    expect(mediaUrl("/media/x.jpg", base)).toBe("http://api.test/media/x.jpg");
    expect(mediaUrl("https://cdn.test/x.jpg", base)).toBe("https://cdn.test/x.jpg");
  });

  // TC-5.4-02 (Q-5.4-1)
  it("shows category filters only from 9 projects with at least 2 categories of 3 or more", () => {
    const eight = [...["a", "b", "c"].map((s) => card(s)), ...["d", "e", "f"].map((s) => card(s, "luxury-weddings")), card("g", "fashion-shows"), card("h", "sports-events")];
    expect(filterCategories(eight)).toEqual([]);
    const oneBig = [...Array.from({ length: 8 }, (_, i) => card(`x${i}`)), card("y", "luxury-weddings")];
    expect(filterCategories(oneBig)).toEqual([]);
    const nine = [...eight, card("i", "fashion-shows")];
    expect(filterCategories(nine)).toEqual([
      { slug: "corporate-events", name: "Corporate Events", count: 3 },
      { slug: "luxury-weddings", name: "Luxury Weddings", count: 3 },
      { slug: "fashion-shows", name: "Fashion Shows", count: 2 },
      { slug: "sports-events", name: "Sports Events", count: 1 },
    ]);
  });

  it("filters by a known category; an unknown one shows everything", () => {
    const list = [card("a"), card("b", "luxury-weddings")];
    expect(selectCategory(list, "luxury-weddings").category).toBe("luxury-weddings");
    expect(selectCategory(list, "luxury-weddings").projects.map((p) => p.slug)).toEqual(["b"]);
    expect(selectCategory(list, "nope")).toEqual({ category: null, projects: list });
    expect(selectCategory(list, undefined)).toEqual({ category: null, projects: list });
  });

  it("pages after 12 projects; out-of-range pages clamp", () => {
    const list = Array.from({ length: 25 }, (_, i) => card(`p${i}`));
    expect(paginate(list, "2")).toMatchObject({ page: 2, pages: 3 });
    expect(paginate(list, "2").items.map((p) => p.slug)[0]).toBe("p12");
    expect(paginate(list, "9").page).toBe(3);
    expect(paginate(list, "x").page).toBe(1);
    expect(paginate(list.slice(0, 12), undefined)).toMatchObject({ page: 1, pages: 1 });
  });

  // TC-5.4-03
  it("turns plain text into paragraphs and lists, never HTML", () => {
    expect(textBlocks("First line\nsame paragraph.\n\n- one\n- two\n\n<b>bold</b>")).toEqual([
      { type: "p", text: "First line\nsame paragraph." },
      { type: "ul", items: ["one", "two"] },
      { type: "p", text: "<b>bold</b>" },
    ]);
    expect(textBlocks(undefined)).toEqual([]);
    expect(textBlocks("  \n\n ")).toEqual([]);
  });

  it("lists only the snapshot facts that are filled in", () => {
    expect(snapshot(card("a", "luxury-weddings", { clientName: "Sample Client Co.", eventDate: "2026-02-12" }))).toEqual([
      { label: "Category", value: "Luxury Weddings" },
      { label: "Client", value: "Sample Client Co." },
      { label: "Date", value: "February 2026" },
    ]);
  });

  // TC-5.4-04: previous / next among the projects this build shows (never a hidden placeholder)
  it("finds previous and next in the manual order, none at the ends or for an unknown project", () => {
    const list = [card("a"), card("b"), card("c")];
    expect(neighbours(list, "b")).toEqual({ previous: { slug: "a", title: "Title a" }, next: { slug: "c", title: "Title c" } });
    expect(neighbours(list, "a")).toEqual({ previous: undefined, next: { slug: "b", title: "Title b" } });
    expect(neighbours(list, "c")).toEqual({ previous: { slug: "b", title: "Title b" }, next: undefined });
    expect(neighbours(list, "x")).toEqual({ previous: undefined, next: undefined });
  });

  it("is live from 3 published projects (Q-5.0-3)", () => {
    expect(OUR_WORK_MIN_PROJECTS).toBe(3);
    expect(ourWorkLive([card("a"), card("b")])).toBe(false);
    expect(ourWorkLive([card("a"), card("b"), card("c")])).toBe(true);
  });

  // TC-5.6-04: a service page's relevant projects (category or listed service, published only, at most 3)
  it("loads up to 3 published projects for a service; an unreachable backend leaves the section out", async () => {
    const fetchImpl = vi.fn(async () => json({ respBody: [card("a"), card("b", "corporate-events", { placeholder: true }), card("c"), card("d"), card("e")] }));
    const found = await loadServiceProjects("corporate-events", { baseUrl: base, fetchImpl, env: "production" });
    expect(found.map((p) => p.slug)).toEqual(["a", "c", "d"]);
    expect(fetchImpl).toHaveBeenCalledWith("http://api.test/api/v1/projects?service=corporate-events&page=0&size=12", expect.objectContaining({ next: { revalidate: 300 } }));
    const down = vi.fn(async () => json({}, 503));
    expect((await loadServiceProjects("corporate-events", { baseUrl: base, fetchImpl: down, env: "production" })).map((p) => p.slug)).toEqual(["a", "c", "d"]);
    expect(await loadServiceProjects("luxury-weddings", { baseUrl: base, fetchImpl: down, env: "production" })).toEqual([]);
  });

  // TC-5.6-03: homepage Featured Work (spec 2.6): 1 featured + up to 4 supporting
  it("picks the first featured project as the lead and up to four others, featured first", () => {
    const list = [card("a"), card("b", "corporate-events", { featured: true }), card("c"), card("d", "corporate-events", { featured: true }), card("e"), card("f"), card("g")];
    const picked = featuredWork(list)!;
    expect(picked.lead.slug).toBe("b");
    expect(picked.supporting.map((p) => p.slug)).toEqual(["d", "a", "c", "e"]);
  });

  it("has no Featured Work below the Our Work threshold, without a featured project or without covers", () => {
    expect(featuredWork([card("a", "corporate-events", { featured: true }), card("b")])).toBeNull();
    expect(featuredWork([card("a"), card("b"), card("c")])).toBeNull();
    const noCover = card("a", "corporate-events", { featured: true, cover: undefined });
    expect(featuredWork([noCover, card("b"), card("c")])).toBeNull();
    expect(featuredWork([card("a", "corporate-events", { featured: true }), card("b"), card("c")])!.supporting).toHaveLength(2);
  });

  // Q-5.0-3: "the thresholds are settings, not code" (5.6)
  it("takes the threshold from OUR_WORK_MIN_PROJECTS; a bad value stops with a clear message", () => {
    expect(ourWorkMinProjects(undefined)).toBe(3);
    expect(ourWorkMinProjects(" 5 ")).toBe(5);
    vi.stubEnv("OUR_WORK_MIN_PROJECTS", "2");
    expect(ourWorkLive([card("a"), card("b")])).toBe(true);
    vi.unstubAllEnvs();
    for (const bad of ["0", "-1", "two", "2.5"]) expect(() => ourWorkMinProjects(bad)).toThrow("OUR_WORK_MIN_PROJECTS must be a whole number of 1 or more");
  });
});
