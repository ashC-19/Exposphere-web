import { describe, expect, it } from "vitest";
import { publishable } from "./placeholders";

const records = [{ id: "a", placeholder: true }, { id: "b" }, { id: "c", placeholder: false }];

describe("publishable() production guard (TC-2.3-12)", () => {
  it("drops placeholder records in production", () => {
    expect(publishable(records, "production").map((r) => r.id)).toEqual(["b", "c"]);
  });

  it("keeps everything in development and test", () => {
    expect(publishable(records, "development")).toHaveLength(3);
    expect(publishable(records, "test")).toHaveLength(3);
  });
});
