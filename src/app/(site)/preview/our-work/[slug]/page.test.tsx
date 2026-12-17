import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://api.test");
import { detail } from "@/test/work-data";
import type { ProjectDetail } from "@/lib/work";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));
const loadPreview = vi.fn<(slug: string, token: string) => Promise<ProjectDetail | null>>();
vi.mock("@/lib/work", async (original) => ({
  ...(await original<typeof import("@/lib/work")>()),
  loadPreview: (slug: string, token: string) => loadPreview(slug, token),
}));

const page = await import("./page");
const props = (token?: string) => ({ params: Promise.resolve({ slug: "summit" }), searchParams: Promise.resolve(token ? { token } : {}) });

// TC-5.4-07
describe("Case-study preview (5.4)", () => {
  beforeEach(() => loadPreview.mockReset());

  it("shows the draft with a visible banner, never indexed or cached", async () => {
    loadPreview.mockResolvedValue(detail({ images: [{ url: "/media/one.jpg?preview=t", width: 1600, height: 900, alt: "Draft image" }] }));
    render(await page.default(props("t")));
    expect(loadPreview).toHaveBeenCalledWith("summit", "t");
    expect(screen.getByRole("status")).toHaveTextContent("Preview — not published");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sample Leadership Summit");
    expect(page.dynamic).toBe("force-dynamic");
    const meta = await page.generateMetadata();
    expect(meta.robots).toEqual({ index: false, follow: false });
  });

  it("is a 404 for a missing, invalid or expired token", async () => {
    loadPreview.mockResolvedValue(null);
    await expect(page.default(props("bad"))).rejects.toThrow("NEXT_NOT_FOUND");
    await expect(page.default(props())).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
