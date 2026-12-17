import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { services } from "@/content/services";
import type { Submitter } from "@/lib/enquiry/types";
import { notAvailableSubmitter } from "@/lib/enquiry/submitters";
import { EnquiryForm } from "./EnquiryForm";

const TODAY = "2026-12-13";
const setup = (props: Partial<Parameters<typeof EnquiryForm>[0]> = {}) => {
  const user = userEvent.setup();
  render(<EnquiryForm submit={notAvailableSubmitter} today={TODAY} {...props} />);
  return user;
};
const fillRequired = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/^Full name/), "Asha Rao");
  await user.type(screen.getByLabelText(/^Email/), "asha@company.com");
  await user.type(screen.getByRole("textbox", { name: /Tell us about your event/ }), "We are planning a product launch.");
};
const send = () => screen.getByRole("button", { name: "Send enquiry" });

describe("EnquiryForm structure", () => {
  it("TC-2.7-03: radio group with the 5 approved types, default Event enquiry", () => {
    setup();
    const group = screen.getByRole("radiogroup", { name: /Enquiry type/ });
    expect(within(group).getAllByRole("radio").map((r) => r.closest("label")?.textContent)).toEqual([
      "Event enquiry",
      "Proposal request",
      "Existing project / client enquiry",
      "Partnership / collaboration",
      "General enquiry",
    ]);
    expect(screen.getByRole("radio", { name: "Event enquiry" })).toBeChecked();
  });

  it("TC-2.7-04: event fields visible with linked labels", () => {
    setup();
    for (const label of [/^Full name/, /^Email/, /^Phone/, /^Organisation/, /^Service/, /^Event date/, /^Event location/, /^Expected audience/, /^Budget/, /Tell us about your event/])
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Proposal needed by/)).toBeNull();
    expect(screen.queryByLabelText(/^Project reference/)).toBeNull();
    expect(screen.queryByLabelText(/^Partnership type/)).toBeNull();
  });

  it("TC-2.7-04: each type shows its own fields and message label", async () => {
    const user = setup();
    await user.click(screen.getByRole("radio", { name: "Proposal request" }));
    expect(screen.getByLabelText(/^Proposal needed by/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Your brief/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Event date/)).toBeNull();
    await user.click(screen.getByRole("radio", { name: "Existing project / client enquiry" }));
    expect(screen.getByLabelText(/^Project reference/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Service/)).toBeNull();
    await user.click(screen.getByRole("radio", { name: "Partnership / collaboration" }));
    expect(screen.getByLabelText(/^Partnership type/)).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "General enquiry" }));
    expect(screen.getByLabelText(/How can we help\?/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Budget/)).toBeNull();
  });

  it("TC-2.7-05: service options are the 8 services in order after the placeholder", () => {
    setup();
    const options = within(screen.getByLabelText(/^Service/)).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["Select a service", ...services.map((s) => s.name)]);
  });

  it("TC-2.7-06/28: no file input and no consent or privacy wording", () => {
    const { container } = render(<EnquiryForm submit={notAvailableSubmitter} today={TODAY} />);
    expect(container.querySelector("input[type=file]")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(container.textContent).not.toMatch(/privacy|consent/i);
  });

  it("TC-2.7-07: required fields are marked and the note is present", () => {
    setup();
    expect(screen.getByText("* required")).toBeInTheDocument();
    for (const label of [/^Full name/, /^Email/, /Tell us about your event/]) expect(screen.getByLabelText(label)).toBeRequired();
    expect(screen.getByLabelText(/^Phone/)).not.toBeRequired();
  });

  it("TC-2.7-23: autocomplete tokens", () => {
    setup();
    expect(screen.getByLabelText(/^Full name/)).toHaveAttribute("autocomplete", "name");
    expect(screen.getByLabelText(/^Email/)).toHaveAttribute("autocomplete", "email");
    expect(screen.getByLabelText(/^Phone/)).toHaveAttribute("autocomplete", "tel");
    expect(screen.getByLabelText(/^Organisation/)).toHaveAttribute("autocomplete", "organization");
  });
});

describe("EnquiryForm validation", () => {
  it("TC-2.7-08/12: empty submit shows a focused summary with 3 errors and inline text + icon", async () => {
    const submit = vi.fn<Submitter>();
    const user = setup({ submit });
    await user.click(send());
    const summary = screen.getByRole("alert");
    expect(summary).toHaveFocus();
    expect(within(summary).getAllByRole("link")).toHaveLength(3);
    const name = screen.getByLabelText(/^Full name/);
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("Enter your full name");
    const inline = document.getElementById(name.getAttribute("aria-describedby")!.split(" ").pop()!)!;
    expect(inline.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(submit).not.toHaveBeenCalled();
  });

  it("TC-2.7-10: a summary link moves focus to its field", async () => {
    const user = setup();
    await user.click(send());
    await user.click(screen.getByRole("link", { name: "Enter a valid email address, like name@company.com" }));
    expect(screen.getByLabelText(/^Email/)).toHaveFocus();
  });

  it("TC-2.7-11: fixing a field clears its error and updates the summary", async () => {
    const user = setup();
    await user.click(send());
    await user.type(screen.getByLabelText(/^Full name/), "Asha Rao");
    expect(screen.getByLabelText(/^Full name/)).not.toHaveAttribute("aria-invalid");
    expect(within(screen.getByRole("alert")).getAllByRole("link")).toHaveLength(2);
  });

  it("TC-2.7-15: partnership requires an organisation", async () => {
    const user = setup();
    await user.click(screen.getByRole("radio", { name: "Partnership / collaboration" }));
    await user.click(send());
    expect(screen.getByLabelText(/^Organisation/)).toHaveAccessibleDescription("Enter your organisation's name");
    expect(screen.getByLabelText(/^Organisation/)).toBeRequired();
  });
});

describe("EnquiryForm conditional fields", () => {
  it("TC-2.7-13: values are kept when switching types", async () => {
    const user = setup();
    await user.type(screen.getByLabelText(/^Event location/), "Mumbai");
    await user.click(screen.getByRole("radio", { name: "General enquiry" }));
    expect(screen.queryByLabelText(/^Event location/)).toBeNull();
    await user.click(screen.getByRole("radio", { name: "Event enquiry" }));
    expect(screen.getByLabelText(/^Event location/)).toHaveValue("Mumbai");
  });

  it("TC-2.7-14/22: hidden fields are neither validated nor sent; values are trimmed", async () => {
    const submit = vi.fn<Submitter>().mockResolvedValue({ ok: false, kind: "not-available" });
    const user = setup({ submit });
    await user.type(screen.getByLabelText(/^Event date/), "2000-01-01");
    await user.click(screen.getByRole("radio", { name: "General enquiry" }));
    await user.type(screen.getByLabelText(/^Full name/), "  Asha Rao  ");
    await user.type(screen.getByLabelText(/^Email/), "asha@company.com");
    await user.type(screen.getByLabelText(/How can we help\?/), "Please send details.");
    await user.click(send());
    // First argument is the draft (3.5 adds a second one: consent, key, honeypot, fill time)
    expect(submit.mock.calls[0][0]).toEqual({ enquiryType: "general", fullName: "Asha Rao", email: "asha@company.com", message: "Please send details." });
  });
});

describe("EnquiryForm service context", () => {
  it("TC-2.7-16: a valid service preselects it with a removable note; selection stays editable", async () => {
    const user = setup({ initialService: "corporate-events" });
    expect(screen.getByRole("radio", { name: "Event enquiry" })).toBeChecked();
    expect(screen.getByLabelText(/^Service/)).toHaveValue("corporate-events");
    expect(screen.getByText(/You're enquiring about:/)).toHaveTextContent("You're enquiring about: Corporate Events");
    await user.selectOptions(screen.getByLabelText(/^Service/), "fashion-shows");
    expect(screen.getByLabelText(/^Service/)).toHaveValue("fashion-shows");
    expect(screen.queryByText(/You're enquiring about:/)).toBeNull();
  });

  it("TC-2.7-16: removing the note clears the preselection", async () => {
    const user = setup({ initialService: "corporate-events" });
    await user.click(screen.getByRole("button", { name: "Remove service selection" }));
    expect(screen.getByLabelText(/^Service/)).toHaveValue("");
    expect(screen.queryByText(/You're enquiring about:/)).toBeNull();
  });

  it("TC-2.7-17: an unknown service is ignored", () => {
    setup({ initialService: "xyz" });
    expect(screen.getByLabelText(/^Service/)).toHaveValue("");
    expect(screen.queryByText(/You're enquiring about:/)).toBeNull();
  });

  // TC-5.6-05: the case study the visitor came from
  describe("project context (5.6)", () => {
    const projects = [{ slug: "sample-summit", title: "Sample Summit" }];

    it("shows About: <project> for a published project and sends its slug", async () => {
      const submit = vi.fn<Submitter>(async () => ({ ok: true as const }));
      const user = setup({ submit, initialService: "corporate-events", initialProject: "sample-summit", projects });
      expect(screen.getByText(/^About:/)).toHaveTextContent("About: Sample Summit");
      await fillRequired(user);
      await user.click(send());
      expect(submit.mock.calls[0][0]).toMatchObject({ contextProject: "sample-summit", service: "corporate-events" });
    });

    it("removing it clears it from what is sent", async () => {
      const submit = vi.fn<Submitter>(async () => ({ ok: true as const }));
      const user = setup({ submit, initialProject: "sample-summit", projects });
      await user.click(screen.getByRole("button", { name: "Remove project: Sample Summit" }));
      expect(screen.queryByText(/^About:/)).toBeNull();
      await fillRequired(user);
      await user.click(send());
      expect(submit.mock.calls[0][0]).not.toHaveProperty("contextProject");
    });

    it("ignores a project the site does not show (not an error)", async () => {
      const submit = vi.fn<Submitter>(async () => ({ ok: true as const }));
      const user = setup({ submit, initialProject: "draft-project", projects });
      expect(screen.queryByText(/^About:/)).toBeNull();
      await fillRequired(user);
      await user.click(send());
      expect(submit.mock.calls[0][0]).not.toHaveProperty("contextProject");
    });
  });
});

describe("EnquiryForm submit states", () => {
  it("TC-2.7-18/19: Phase 2 shows the not-active notice, never success, and keeps the data", async () => {
    const user = setup();
    await fillRequired(user);
    await user.click(send());
    const notice = await screen.findByText(/Online enquiries are not active yet/);
    expect(notice).toHaveTextContent("Online enquiries are not active yet. Please email info@exposphere.in or call +91 75063 83386.");
    expect(notice.closest("[role=status]")).not.toBeNull();
    expect(document.body.textContent).not.toMatch(/\bsent\b|received|thank you|success/i);
    expect(screen.getByLabelText(/^Full name/)).toHaveValue("Asha Rao");
  });

  it("TC-2.7-20: submitting state disables the button and blocks a second submit", async () => {
    let resolve!: (v: { ok: true }) => void;
    const submit = vi.fn<Submitter>(() => new Promise((r) => (resolve = r)));
    const user = setup({ submit });
    await fillRequired(user);
    await user.click(send());
    const busy = screen.getByRole("button", { name: /Sending…/ });
    expect(busy).toBeDisabled();
    expect(within(busy).getByRole("status")).toBeInTheDocument();
    await user.click(busy);
    expect(submit).toHaveBeenCalledTimes(1);
    resolve({ ok: true });
    expect(await screen.findByText(/Your enquiry has been sent/)).toBeInTheDocument();
  });

  it("TC-2.7-21: a failed submit offers a retry that calls submit again and keeps the data", async () => {
    const submit = vi.fn<Submitter>().mockResolvedValueOnce({ ok: false, kind: "error" }).mockResolvedValueOnce({ ok: true });
    const user = setup({ submit });
    await fillRequired(user);
    await user.click(send());
    expect(await screen.findByText(/We couldn't send your enquiry/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Full name/)).toHaveValue("Asha Rao");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(submit).toHaveBeenCalledTimes(2);
    expect(await screen.findByText(/Your enquiry has been sent/)).toBeInTheDocument();
  });

  it("shows a message character count", async () => {
    const user = setup();
    await user.type(screen.getByRole("textbox", { name: /Tell us about your event/ }), "Hello");
    expect(screen.getByText("5 / 2,000 characters")).toBeInTheDocument();
  });
});
