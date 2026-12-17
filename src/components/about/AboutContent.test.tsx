import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { about } from "@/content/about";
import { allReady } from "@/content/navigation";
import { AboutContent } from "./AboutContent";

describe("About page sections (2.4)", () => {
  it("TC-2.4-01/10: one h1, then h2 per section, h3 for items", () => {
    render(<AboutContent content={about} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Creating Experiences That Matter\.$/);
    expect(screen.queryByRole("heading", { level: 1, name: /More Than Events/ })).toBeNull();
    const h2 = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(h2).toEqual(["Who We Are", "Our Vision", "Our Approach", "Why Choose ExpoSphere?", expect.any(String)]);
    const levels = screen.getAllByRole("heading").map((h) => Number(h.tagName.slice(1)));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  });

  it("TC-2.4-04: the approach section has id=approach", () => {
    const { container } = render(<AboutContent content={about} />);
    expect(container.querySelector("#approach")).toContainElement(screen.getByRole("heading", { name: "Our Approach" }));
  });

  it("TC-2.4-03: sections without content are not rendered", () => {
    render(<AboutContent content={{ ...about, vision: undefined }} />);
    expect(screen.queryByRole("heading", { name: "Our Vision" })).toBeNull();
    expect(screen.queryByRole("heading", { name: /Our Story|Our Values|Our Team|Mission/ })).toBeNull();
  });

  it("renders values, story and mission when supplied", () => {
    render(
      <AboutContent
        content={{
          ...about,
          mission: "Mission text",
          story: ["Story text"],
          values: [{ title: "Value A", description: "About A" }],
          team: [],
        }}
      />,
    );
    expect(screen.getByRole("heading", { name: "Our Story" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Our Mission" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Our Values" })).toBeInTheDocument();
  });

  it("TC-2.4-07: closing CTAs, no Our Work", () => {
    render(<AboutContent content={about} />);
    expect(screen.getAllByRole("link", { name: /Discuss Your Event/ }).at(-1)).toHaveAttribute("href", "/contact");
    expect(screen.queryByRole("link", { name: /Our Work/ })).toBeNull();
  });

  // TC-5.6-02
  it("closes with Explore Our Work once Our Work is live", () => {
    render(<AboutContent content={about} ready={allReady} />);
    expect(screen.getByRole("link", { name: /Explore Our Work/ })).toHaveAttribute("href", "/our-work");
  });
});
