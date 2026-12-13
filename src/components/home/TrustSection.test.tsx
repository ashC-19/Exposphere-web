import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { clientLogos, testimonials } from "@/content/trust";
import { TrustSection } from "./TrustSection";

describe("TrustSection (2.3)", () => {
  it("shows the heading, a logo list with names as alt, and 3 testimonials as figures", () => {
    render(<TrustSection env="development" />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Trusted Relationships. Meaningful Experiences.");
    const logos = screen.getByRole("list", { name: "Clients" });
    for (const l of clientLogos) expect(within(logos).getByRole("img", { name: l.name })).toBeInTheDocument();
    const figures = screen.getAllByRole("figure");
    expect(figures).toHaveLength(3);
    for (const f of figures) {
      expect(f.querySelector("blockquote")).not.toBeNull();
      expect(f.querySelector("figcaption")).not.toBeNull();
      expect(f.querySelector("img")).toBeNull(); // no photos
    }
    expect(screen.queryByText(/★|stars?/i)).toBeNull();
    expect(screen.queryByRole("button")).toBeNull(); // no slide controls (TC-2.3-10)
  });

  it("TC-2.3-11: marks the placeholder blocks with a Sample content badge outside production", () => {
    render(<TrustSection env="development" />);
    expect(screen.getAllByText("Sample content").length).toBeGreaterThanOrEqual(2);
  });

  it("TC-2.3-12: renders nothing in production while every record is a placeholder", () => {
    const { container } = render(<TrustSection env="production" />);
    expect(container).toBeEmptyDOMElement();
    expect(testimonials.every((t) => t.placeholder)).toBe(true);
  });
});
