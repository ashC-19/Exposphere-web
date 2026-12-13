import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Differentiators } from "./Differentiators";

describe("Differentiators (shared, 2.3 / 2.4)", () => {
  it("shows eyebrow, h2 and four items with decorative icons", () => {
    const { container } = render(<Differentiators />);
    expect(screen.getByText("The ExpoSphere Difference.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(/^Why Choose ExpoSphere\?$/);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(4);
    for (const item of items) expect(item.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("section")).toHaveAttribute("data-surface", "dark");
  });
});
