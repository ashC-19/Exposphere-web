import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { allReady, pageReady, type Readiness } from "@/content/navigation";
import { ContentUnavailableError, type ProjectCard } from "@/lib/work";
import { card } from "@/test/work-data";

let search = new URLSearchParams("");
vi.mock("next/navigation", () => ({ useSearchParams: () => search, useRouter: () => ({ push: vi.fn() }) }));
vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://api.test");
const siteReadiness = vi.fn<() => Promise<Readiness>>(async () => pageReady);
vi.mock("@/lib/readiness", () => ({ siteReadiness: () => siteReadiness() }));
const loadProjects = vi.fn<() => Promise<ProjectCard[]>>();
vi.mock("@/lib/work", async (original) => ({ ...(await original<typeof import("@/lib/work")>()), loadProjects: () => loadProjects() }));
const { default: Page, metadata } = await import("./page");
const ContactPage = async () => render(await Page());
beforeEach(() => {
  search = new URLSearchParams("");
  siteReadiness.mockResolvedValue(pageReady);
  loadProjects.mockResolvedValue([]);
});

describe("Contact page", () => {
  it("TC-2.7-02: one h1, labelled contact details and form sections", async () => {
    await ContactPage();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Discuss Your Event");
    expect(screen.getByRole("region", { name: "Contact details" })).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "Enquiry form" })).toBeInTheDocument();
  });

  it("TC-2.7-29: unique title and description", () => {
    expect(metadata.title).toBe("Discuss Your Event");
    expect(String(metadata.description)).toMatch(/ExpoSphere/);
  });

  // TC-5.6-05 / 02: from a case study, with Our Work live
  it("shows About: <project> for ?project= of a shown case study, and View Our Work", async () => {
    siteReadiness.mockResolvedValue(allReady);
    loadProjects.mockResolvedValue([card("summit"), card("b"), card("c")]);
    search = new URLSearchParams("service=corporate-events&project=summit");
    await ContactPage();
    expect(screen.getByText(/^About:/)).toHaveTextContent("About: Sample summit");
    expect(screen.getByRole("link", { name: /View Our Work/ })).toHaveAttribute("href", "/our-work");
  });

  // The enquiry form never depends on the content API.
  it("still shows the form when the content API cannot be reached", async () => {
    loadProjects.mockRejectedValue(new ContentUnavailableError("http://api.test"));
    search = new URLSearchParams("project=summit");
    await ContactPage();
    expect(screen.getByRole("form", { name: "Enquiry form" })).toBeInTheDocument();
    expect(screen.queryByText(/^About:/)).toBeNull();
  });

  it("ignores ?project= while Our Work is not live", async () => {
    loadProjects.mockResolvedValue([card("summit")]);
    search = new URLSearchParams("project=summit");
    await ContactPage();
    expect(screen.queryByText(/^About:/)).toBeNull();
  });
});
