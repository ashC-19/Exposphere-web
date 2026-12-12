import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "./page";

vi.mock("@/lib/api", () => ({ apiGet: vi.fn(() => new Promise(() => {})) }));

afterEach(cleanup);

describe("Foundation page", () => {
  it("shows the ExpoSphere heading and the application name", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "ExpoSphere" }),
    ).toBeDefined();
    expect(screen.getByText("Public website")).toBeDefined();
  });

  it("shows the backend status check", () => {
    render(<Home />);

    expect(screen.getByText("Checking backend…")).toBeDefined();
  });

  it("contains no create-next-app demo content", () => {
    render(<Home />);

    expect(screen.queryByText(/deploy now/i)).toBeNull();
    expect(screen.queryByText(/to get started, edit/i)).toBeNull();
    expect(screen.queryByAltText(/next\.js logo/i)).toBeNull();
  });
});
