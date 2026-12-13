import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "./Logo";

const img = (c: HTMLElement) => c.querySelector("img")!;

describe("Logo (TC-16-01)", () => {
  it("uses the light-background wordmark by default", () => {
    const { container } = render(<Logo />);
    expect(decodeURIComponent(img(container).getAttribute("src")!)).toMatch(/\/brand\/logo-wordmark\.png/);
    expect(screen.getByRole("link", { name: "ExpoSphere – home" })).toHaveAttribute("href", "/");
  });

  it("uses the interim dark-background wordmark (ivory EXP) on dark surfaces", () => {
    const { container } = render(<Logo tone="dark" />);
    expect(decodeURIComponent(img(container).getAttribute("src")!)).toMatch(/\/brand\/logo-wordmark-dark\.png/);
    expect(screen.getByRole("link", { name: "ExpoSphere – home" })).toBeInTheDocument();
  });
});
