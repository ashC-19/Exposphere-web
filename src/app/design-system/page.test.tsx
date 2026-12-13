import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("@/lib/api", () => ({ apiGet: vi.fn(() => new Promise(() => {})) }));

import DesignSystemPage from "./page";
import { colours } from "./preview-data";

/** Sub-module 1.4: dev-only style preview (TC-1.4-12). */
describe("design system preview page", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("renders in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    render(<DesignSystemPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Design system" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Colours" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Typography" })).toBeTruthy();
  });

  it("shows the backend status check (moved from the old foundation page in 2.1)", () => {
    vi.stubEnv("NODE_ENV", "development");
    render(<DesignSystemPage />);
    expect(screen.getByText("Checking backend…")).toBeTruthy();
  });

  it("shows the Phase 2 components (2.8): cards, breadcrumbs, form controls, error summary, badge", () => {
    vi.stubEnv("NODE_ENV", "development");
    render(<DesignSystemPage />);
    expect(screen.getByRole("heading", { level: 2, name: "Cards and navigation" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "Sample card" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Form controls" })).toBeTruthy();
    expect(screen.getByRole("radiogroup")).toBeTruthy();
    expect(screen.getByRole("combobox", { name: /Service/ })).toBeTruthy();
    expect(screen.getByLabelText(/Event date/)).toHaveAttribute("type", "date");
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getAllByText("Sample image").length).toBeGreaterThan(0);
  });

  it("is not available in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(() => render(<DesignSystemPage />)).toThrow("NEXT_NOT_FOUND");
  });

  it("shows the same hex values as tokens.css", () => {
    const css = readFileSync(join(process.cwd(), "src/styles/tokens.css"), "utf8");
    for (const { token, hex } of colours) {
      expect(css).toContain(`--color-${token}: ${hex};`);
    }
  });
});
