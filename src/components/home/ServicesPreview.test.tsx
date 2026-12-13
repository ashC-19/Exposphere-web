import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allReady } from "@/content/navigation";
import { services } from "@/content/services";
import { ServicesPreview } from "./ServicesPreview";

describe("ServicesPreview (2.2)", () => {
  it("TC-2.2-09/10: all 8 services in order, h3 titles linking to their pages", () => {
    render(<ServicesPreview ready={allReady} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Experiences Designed Around Your Vision.");
    const list = screen.getByRole("list");
    const titles = within(list).getAllByRole("heading", { level: 3 });
    expect(titles.map((h) => h.textContent)).toEqual(services.map((s) => s.name));
    for (const s of services) expect(within(list).getByRole("link", { name: s.name })).toHaveAttribute("href", `/services/${s.slug}`);
    expect(within(list).getAllByRole("link")).toHaveLength(8);
  });

  it("TC-2.2-12: View All Services → /services", () => {
    render(<ServicesPreview ready={allReady} />);
    expect(screen.getByRole("link", { name: /View All Services/ })).toHaveAttribute("href", "/services");
  });
});
