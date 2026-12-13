import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allReady } from "@/content/navigation";
import { AboutPreview } from "./AboutPreview";

describe("AboutPreview (TC-2.2-08)", () => {
  it("shows the approved h2, both paragraphs and the image", () => {
    render(<AboutPreview ready={allReady} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(/^More Than Events\. We Create Experiences\.$/);
    expect(screen.getByText(/^ExpoSphere Events Private Limited is a Mumbai-based/)).toBeInTheDocument();
    expect(screen.getByText(/^We specialize in/)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /banquet/i })).toBeInTheDocument();
  });

  it("links Discover Our Story to /about only when About is ready", () => {
    const { unmount } = render(<AboutPreview ready={allReady} />);
    expect(screen.getByRole("link", { name: /Discover Our Story/ })).toHaveAttribute("href", "/about");
    unmount();
    render(<AboutPreview ready={{ ...allReady, about: false }} />);
    expect(screen.queryByRole("link", { name: /Discover Our Story/ })).toBeNull();
  });
});
