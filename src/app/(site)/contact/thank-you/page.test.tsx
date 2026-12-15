import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { saveResult } from "@/lib/enquiry/draft";
import Page, { metadata } from "./page";

/** Sub-module 3.5: confirmation page (TC-3.5-09). */
afterEach(() => sessionStorage.clear());

describe("/contact/thank-you", () => {
  it("is never indexed", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it("shows the reference from this tab's last enquiry", async () => {
    saveResult({ reference: "EXP-2612-AAAAAA", duplicate: false });
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: "Thank you for your enquiry" })).toBeInTheDocument();
    expect(await screen.findByText("EXP-2612-AAAAAA")).toBeInTheDocument();
    expect(screen.getByText(/We have received your enquiry/)).toBeInTheDocument();
    expect(screen.getByText(/confirmation email/)).toBeInTheDocument();
  });

  it("a duplicate says we already have it", async () => {
    saveResult({ reference: "EXP-2612-AAAAAA", duplicate: true });
    render(<Page />);
    expect(await screen.findByText(/We already have this enquiry/)).toBeInTheDocument();
    expect(screen.getByText("EXP-2612-AAAAAA")).toBeInTheDocument();
    expect(screen.queryByText(/confirmation email/)).toBeNull();
  });

  it("without a reference shows a general thank-you", () => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: "Thank you for your enquiry" })).toBeInTheDocument();
    expect(screen.queryByText(/EXP-/)).toBeNull();
    expect(screen.getByText(/Thank you for getting in touch/)).toBeInTheDocument();
  });

  it("offers ways on and our contact details", () => {
    render(<Page />);
    expect(screen.getByRole("link", { name: /Back to Home/ })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /Explore Our Services/ })).toHaveAttribute("href", "/services");
    expect(screen.getByRole("link", { name: "info@exposphere.in" })).toHaveAttribute("href", "mailto:info@exposphere.in");
  });
});
