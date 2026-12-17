import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Showreel } from "./Showreel";

// TC-5.5-08 (Q-5.5-2)
describe("Showreel (5.5)", () => {
  const props = { videoId: "abcDEF12345", title: "Sample showreel", poster: { src: "/images/placeholder/home-hero.jpg" } };

  it("loads nothing from YouTube until the visitor chooses to play", async () => {
    render(<Showreel {...props} />);
    expect(document.querySelector("iframe")).toBeNull();
    expect(screen.getByText(/loads a YouTube player/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Play the showreel: Sample showreel" }));
    const frame = document.querySelector("iframe")!;
    expect(frame).toHaveAttribute("title", "Sample showreel");
    const src = new URL(frame.getAttribute("src")!);
    expect(src.origin).toBe("https://www.youtube-nocookie.com");
    expect(src.pathname).toBe("/embed/abcDEF12345");
    expect(src.searchParams.get("cc_load_policy")).toBe("1");
    expect(src.searchParams.has("autoplay")).toBe(false);
  });

  it("refuses an id that is not a YouTube video id", () => {
    expect(() => render(<Showreel {...props} videoId="x/../y" />)).toThrow("Invalid YouTube video id");
  });
});
