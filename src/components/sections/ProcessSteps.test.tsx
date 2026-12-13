import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { approachSteps } from "@/content/differentiators";
import { ProcessSteps } from "./ProcessSteps";

describe("ProcessSteps (TC-2.4-05)", () => {
  it("is an ordered list of the steps with h3 titles", () => {
    render(<ProcessSteps steps={approachSteps} />);
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(within(list).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Understand",
      "Conceptualize",
      "Plan & Coordinate",
      "Execute",
    ]);
  });
});
