import { describe, expect, it } from "vitest";
import { metadata } from "./page";

describe("About page metadata (TC-2.4-13)", () => {
  it("has its own title and description", () => {
    expect(metadata.title).toBe("About Us");
    expect(String(metadata.description)).toMatch(/Mumbai/);
  });
});
