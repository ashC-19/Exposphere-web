import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Card } from "./Card";

const image = { src: "/images/placeholder/services/corporate-events.jpg", alt: "Audience at a conference", placeholder: true };

describe("Card", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("shows image, title and description; with a link, the title is the single link", () => {
    render(<Card title="Corporate Events" description="Text" image={image} href="/services/corporate-events" linkLabel="Explore Service" />);
    expect(screen.getByRole("img", { name: "Audience at a conference" })).toHaveAttribute("width");
    expect(screen.getByRole("heading", { name: "Corporate Events" })).toBeInTheDocument();
    expect(screen.getByText("Text")).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("Corporate Events");
    expect(links[0]).toHaveAttribute("href", "/services/corporate-events");
    expect(screen.getByText("Explore Service")).toHaveAttribute("aria-hidden", "true");
  });

  it("without a link, it has no link and no link label", () => {
    render(<Card title="Corporate Events" description="Text" image={image} linkLabel="Explore Service" />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText("Explore Service")).toBeNull();
  });

  it("marks placeholder images with a badge outside production only", () => {
    vi.stubEnv("NODE_ENV", "development");
    const { unmount } = render(<Card title="T" description="D" image={image} />);
    expect(screen.getByText("Sample image")).toBeInTheDocument();
    unmount();
    vi.stubEnv("NODE_ENV", "production");
    render(<Card title="T" description="D" image={image} />);
    expect(screen.queryByText("Sample image")).toBeNull();
  });
});

describe("Card eyebrow (5.4)", () => {
  it("shows a small label above the title, after it in the reading order", () => {
    render(<Card title="Sample summit" eyebrow="Corporate Events" description="d" image={{ src: "/x.jpg", alt: "x" }} href="/our-work/s" linkLabel="View Project" />);
    const heading = screen.getByRole("heading", { name: "Sample summit" });
    const label = screen.getByText("Corporate Events");
    expect(heading.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(label.className).toContain("order-first");
  });

  // 5.6: the Featured Work lead card is 16:9
  it("frames the image 16:9 when asked", () => {
    const { container } = render(<Card title="T" description="D" image={{ src: "/x.jpg", alt: "X" }} href="/x" linkLabel="View" aspect="16/9" />);
    expect(container.querySelector(".aspect-video")).not.toBeNull();
    expect(container.querySelector(".aspect-\\[4\\/3\\]")).toBeNull();
  });
});
