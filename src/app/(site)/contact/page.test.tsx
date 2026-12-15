import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ContactPage, { metadata } from "./page";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(""), useRouter: () => ({ push: vi.fn() }) }));

describe("Contact page", () => {
  it("TC-2.7-02: one h1, labelled contact details and form sections", () => {
    render(<ContactPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Discuss Your Event");
    expect(screen.getByRole("region", { name: "Contact details" })).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "Enquiry form" })).toBeInTheDocument();
  });

  it("TC-2.7-29: unique title and description", () => {
    expect(metadata.title).toBe("Discuss Your Event");
    expect(String(metadata.description)).toMatch(/ExpoSphere/);
  });
});
