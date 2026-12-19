import { describe, expect, it, vi } from "vitest";
import { publishable, showsSampleContent } from "./placeholders";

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

// Demo deployment (TC-D-05..06): the hosted demo may show the labelled sample content in a production build.
describe("sample content switch for the demo", () => {
  it("keeps placeholder records in production when NEXT_PUBLIC_SHOW_SAMPLE_CONTENT is true", () => {
    expect(publishable(records, "production", "true")).toHaveLength(3);
  });

  it("still drops them in production for any other value", () => {
    expect(publishable(records, "production", undefined).map((r) => r.id)).toEqual(["b", "c"]);
    expect(publishable(records, "production", "yes").map((r) => r.id)).toEqual(["b", "c"]);
  });

  it("reads the switch from the environment by default", () => {
    vi.stubEnv("NEXT_PUBLIC_SHOW_SAMPLE_CONTENT", "true");
    try {
      expect(showsSampleContent("production")).toBe(true);
      expect(publishable(records, "production")).toHaveLength(3);
    } finally {
      vi.unstubAllEnvs();
    }
    expect(showsSampleContent("production")).toBe(false);
    expect(showsSampleContent("development")).toBe(true);
  });
});
