import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { card } from "@/test/work-data";

vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://api.test");
const { FeaturedWork } = await import("./FeaturedWork");

// TC-5.6-03
describe("FeaturedWork (5.6, spec 2.6)", () => {
  const projects = [card("lead", "corporate-events", { featured: true }), ...["b", "c", "d", "e", "f"].map((s) => card(s))];

  it("shows one 16:9 lead and four 4:3 supporting projects on Warm Ivory, with View All Projects", () => {
    const { container } = render(<FeaturedWork projects={projects} />);
    const section = container.querySelector("section")!;
    expect(section).toHaveClass("bg-ivory");
    expect(within(section).getByRole("heading", { level: 2 })).toHaveTextContent("Featured Work");
    const cards = within(section).getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(cards).toEqual(["Sample lead", "Sample b", "Sample c", "Sample d", "Sample e"]);
    expect(section.querySelectorAll(".aspect-video")).toHaveLength(1);
    expect(section.querySelectorAll(".aspect-\\[4\\/3\\]")).toHaveLength(4);
    expect(screen.getByRole("link", { name: /View All Projects/ })).toHaveAttribute("href", "/our-work");
    expect(screen.queryByRole("button")).toBeNull(); // no carousel
  });

  it("renders nothing without a featured project", () => {
    const { container } = render(<FeaturedWork projects={projects.map((p) => ({ ...p, featured: false }))} />);
    expect(container).toBeEmptyDOMElement();
  });
});
