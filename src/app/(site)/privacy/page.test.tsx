import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { privacy } from "@/content/legal";
import Page, { metadata } from "./page";

describe("Privacy Policy page (TC-16-08)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is hidden (404) in production while the draft is not approved", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(() => render(<Page />)).toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
  });

  it("renders in development with a draft notice, one h1 and every section", () => {
    vi.stubEnv("NODE_ENV", "development");
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: "Privacy Policy" })).toBeInTheDocument();
    expect(screen.getByRole("note")).toHaveTextContent(/Draft – needs legal review/);
    for (const s of privacy.sections) expect(screen.getByRole("heading", { level: 2, name: s.heading })).toBeInTheDocument();
  });

  it("is never indexed while it is a draft", () => {
    expect(metadata.title).toBe("Privacy Policy");
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
