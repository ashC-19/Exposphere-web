import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SiteError from "./error";

// TC-5.4-06: if content cannot be loaded and there is no earlier copy, visitors get a branded page, not a blank one.
describe("Site error page (5.4)", () => {
  it("explains the problem in plain words, offers a retry and the homepage, and shows no technical detail", async () => {
    const reset = vi.fn();
    render(<SiteError error={Object.assign(new Error("The content API (http://x) could not be reached"), { digest: "123" })} reset={reset} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("This page could not be loaded");
    expect(screen.queryByText(/content API|http:\/\/x/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "Go to the homepage" })).toHaveAttribute("href", "/");
  });
});
