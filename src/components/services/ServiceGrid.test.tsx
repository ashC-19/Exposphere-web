import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allReady } from "@/content/navigation";
import { services } from "@/content/services";
import { ServiceGrid } from "./ServiceGrid";

describe("ServiceGrid", () => {
  it("TC-2.5-02/04: the 8 services from services.ts, in order, as list items", () => {
    render(<ServiceGrid ready={allReady} />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((li) => within(li).getByRole("heading").textContent)).toEqual(services.map((s) => s.name));
    expect(items.map((li) => within(li).getByText(/\./).textContent)).toEqual(services.map((s) => s.tagline));
  });

  it("TC-2.5-03: links each card to its detail page once those pages exist", () => {
    render(<ServiceGrid ready={allReady} />);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(services.map((s) => `/services/${s.slug}`));
  });

  it("Q-2.5-3: no card links while the detail pages do not exist", () => {
    render(<ServiceGrid ready={{ ...allReady, serviceDetails: false }} />);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
});
