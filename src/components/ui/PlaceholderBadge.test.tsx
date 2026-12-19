import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlaceholderBadge } from "./PlaceholderBadge";

// X-3 and demo deployment (TC-D-07): the badge marks sample content wherever sample content is shown.
describe("PlaceholderBadge", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("shows in development and test builds", () => {
    render(<PlaceholderBadge label="Sample image" />);
    expect(screen.getByText("Sample image")).toBeInTheDocument();
  });

  it("is not rendered in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    const { container } = render(<PlaceholderBadge />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows in production when the demo switch shows sample content", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SHOW_SAMPLE_CONTENT", "true");
    render(<PlaceholderBadge />);
    expect(screen.getByText("Sample content")).toBeInTheDocument();
  });
});
