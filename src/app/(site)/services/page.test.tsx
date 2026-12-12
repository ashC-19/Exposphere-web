import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ServicesPage, { metadata } from "./page";

describe("Services overview page", () => {
  it("TC-2.5-01: h1 and intro", () => {
    render(<ServicesPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Experiences Designed Around Your Vision.");
    expect(screen.getByText(/Eight specialist services/)).toBeInTheDocument();
  });

  it("TC-2.5-05/08: Discuss Your Event CTA to /contact; no Our Work, filters, prices or booking", () => {
    const { container } = render(<ServicesPage />);
    const ctas = screen.getAllByRole("link", { name: /Discuss Your Event/ });
    expect(ctas.length).toBeGreaterThanOrEqual(1);
    for (const a of ctas) expect(a).toHaveAttribute("href", "/contact");
    expect(screen.queryByRole("link", { name: /Our Work/ })).toBeNull();
    expect(container.querySelector("select, input")).toBeNull();
    expect(container.textContent).not.toMatch(/₹|price|book now|filter/i);
  });

  it("TC-2.5-12: unique title and description", () => {
    expect(metadata.title).toBe("Services");
    expect(String(metadata.description)).toMatch(/exhibitions/i);
  });
});
