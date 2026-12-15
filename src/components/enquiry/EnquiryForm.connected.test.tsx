import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Submitter, SubmitResult } from "@/lib/enquiry/types";
import { loadDraft, saveDraft } from "@/lib/enquiry/draft";
import { emptyValues } from "@/lib/enquiry/validation";
import { EnquiryForm } from "./EnquiryForm";

/** Sub-module 3.5: the form connected to the API (TC-3.5-02 to 12). */
const TODAY = "2026-12-16";
type DataLayerWindow = Window & { dataLayer?: unknown[] };

afterEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  delete (window as DataLayerWindow).dataLayer;
});

const ok: SubmitResult = { ok: true, reference: "EXP-2612-AAAAAA", duplicate: false };

function setup(props: Partial<Parameters<typeof EnquiryForm>[0]> = {}) {
  const user = userEvent.setup();
  const submit = vi.fn<Submitter>().mockResolvedValue(ok);
  const onSuccess = vi.fn();
  const view = render(<EnquiryForm submit={submit} requireConsent saveDraft onSuccess={onSuccess} today={TODAY} {...props} />);
  return { user, submit, onSuccess, view };
}

async function fillRequired(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/^Full name/), "Asha Rao");
  await user.type(screen.getByLabelText(/^Email/), "asha@company.com");
  await user.type(screen.getByRole("textbox", { name: /Tell us about your event/ }), "We are planning a product launch.");
}
const consent = () => screen.getByRole("checkbox", { name: /I agree to the Privacy Policy/ });
const send = () => screen.getByRole("button", { name: "Send enquiry" });

describe("consent (TC-3.5-07)", () => {
  it("is required and links to the Privacy Policy in a new tab", () => {
    setup();
    expect(consent()).toBeRequired();
    expect(consent()).not.toBeChecked();
    const link = screen.getByRole("link", { name: /Privacy Policy/ });
    expect(link).toHaveAttribute("href", "/privacy");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAccessibleName(/opens in a new tab/);
  });

  it("unchecked: error on the box and in the summary; nothing sent", async () => {
    const { user, submit } = setup();
    await fillRequired(user);
    await user.click(send());
    expect(submit).not.toHaveBeenCalled();
    expect(consent()).toHaveAccessibleDescription(/Please agree to the Privacy Policy to send your enquiry/);
    const summary = screen.getByRole("alert");
    expect(within(summary).getByRole("link", { name: "Please agree to the Privacy Policy to send your enquiry" })).toBeInTheDocument();
    expect(summary).toHaveFocus();
  });

  it("is not shown while online enquiries are off (Phase 2 mode)", () => {
    render(<EnquiryForm submit={vi.fn<Submitter>()} today={TODAY} />);
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
});

describe("successful submit (TC-3.5-02)", () => {
  it("sends the draft with consent, a key, the honeypot and the fill time, then hands over the reference", async () => {
    const { user, submit, onSuccess } = setup();
    await fillRequired(user);
    await user.click(consent());
    await user.click(send());
    expect(submit).toHaveBeenCalledTimes(1);
    const [draft, extras] = submit.mock.calls[0];
    expect(draft).toEqual({ enquiryType: "event", fullName: "Asha Rao", email: "asha@company.com", message: "We are planning a product launch." });
    expect(extras.consent).toBe(true);
    expect(extras.website).toBe("");
    expect(extras.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/);
    expect(extras.fillTimeMs).toBeGreaterThanOrEqual(0);
    expect(onSuccess).toHaveBeenCalledWith({ reference: "EXP-2612-AAAAAA", duplicate: false });
  });

  it("TC-3.5-11: records an analytics event without personal data", async () => {
    const { user } = setup({ initialService: "corporate-events" });
    await fillRequired(user);
    await user.click(consent());
    await user.click(send());
    expect((window as DataLayerWindow).dataLayer).toEqual([
      { event: "enquiry_submitted", enquiry_type: "event", service: "corporate-events", duplicate: false },
    ]);
  });
});

describe("retry (TC-3.5-03, 05)", () => {
  it("a retry after a failure uses the same key, so the server stores one enquiry", async () => {
    const { user, submit } = setup();
    submit.mockResolvedValueOnce({ ok: false, kind: "error" });
    await fillRequired(user);
    await user.click(consent());
    await user.click(send());
    expect(await screen.findByText(/We couldn't send your enquiry/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Full name/)).toHaveValue("Asha Rao");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(submit).toHaveBeenCalledTimes(2);
    expect(submit.mock.calls[1][1].idempotencyKey).toBe(submit.mock.calls[0][1].idempotencyKey);
  });
});

describe("server answers (TC-3.5-04, 06; TC-3.3-07)", () => {
  it("field errors from the server appear on the fields and in the focused summary", async () => {
    const { user, submit } = setup();
    submit.mockResolvedValueOnce({ ok: false, kind: "invalid", fieldErrors: { email: "Enter a valid email address, like name@company.com" } });
    await fillRequired(user);
    await user.click(consent());
    await user.click(send());
    expect(await screen.findByRole("alert")).toHaveFocus();
    expect(screen.getByLabelText(/^Email/)).toHaveAccessibleDescription(/Enter a valid email address/);
  });

  it.each([
    [540, "Please try again in 9 minutes."],
    [60, "Please try again in 1 minute."],
    [86_000, "Please try again in 24 hours."],
  ])("rate limited for %i s: %s", async (seconds, text) => {
    const { user, submit } = setup();
    submit.mockResolvedValueOnce({ ok: false, kind: "rate-limited", retryAfterSeconds: seconds });
    await fillRequired(user);
    await user.click(consent());
    await user.click(send());
    const message = await screen.findByText(/You have sent several enquiries in a short time/);
    expect(message).toHaveTextContent(text);
    expect(message.closest("[role=status]")).not.toBeNull();
    expect(screen.getByLabelText(/^Full name/)).toHaveValue("Asha Rao");
  });

  it("too fast: asks to check and send again; sending again works", async () => {
    const { user, submit, onSuccess } = setup();
    submit.mockResolvedValueOnce({ ok: false, kind: "too-fast" });
    await fillRequired(user);
    await user.click(consent());
    await user.click(send());
    expect(await screen.findByText("Please take a moment to check your details, then send your enquiry again.")).toBeInTheDocument();
    await user.click(send());
    expect(onSuccess).toHaveBeenCalled();
  });
});

describe("draft saving (TC-3.5-08, 12)", () => {
  it("values survive a reload in the same tab, never in localStorage", async () => {
    const { user, view } = setup();
    await user.type(screen.getByLabelText(/^Full name/), "Asha Rao");
    await user.click(consent());
    view.unmount();
    setup();
    expect(await screen.findByDisplayValue("Asha Rao")).toBeInTheDocument();
    expect(consent()).toBeChecked();
    expect(localStorage.length).toBe(0);
  });

  it("restores under StrictMode too (mount, unmount, mount must not overwrite the draft with an empty form)", async () => {
    saveDraft({ values: { ...emptyValues, fullName: "Asha Rao" }, consent: false, startedAt: Date.now(), idempotencyKey: "3f2b8c1e-8a3d-4b7a-9f1e-2c6d5e4f3a2b" });
    render(
      <StrictMode>
        <EnquiryForm submit={vi.fn<Submitter>()} requireConsent saveDraft today={TODAY} />
      </StrictMode>,
    );
    expect(await screen.findByDisplayValue("Asha Rao")).toBeInTheDocument();
    expect(loadDraft()!.values.fullName).toBe("Asha Rao");
  });

  it("is cleared after success", async () => {
    const { user } = setup();
    await fillRequired(user);
    await user.click(consent());
    await user.click(send());
    expect(loadDraft()).toBeNull();
  });

  it("a restored draft keeps its start time", async () => {
    saveDraft({
      values: { ...emptyValues, fullName: "Asha Rao", email: "asha@company.com", message: "We are planning a product launch." },
      consent: true,
      startedAt: Date.now() - 60_000,
      idempotencyKey: "3f2b8c1e-8a3d-4b7a-9f1e-2c6d5e4f3a2b",
    });
    const { user, submit } = setup();
    await screen.findByDisplayValue("Asha Rao");
    await user.click(send());
    expect(submit.mock.calls[0][1].fillTimeMs).toBeGreaterThanOrEqual(60_000);
    expect(submit.mock.calls[0][1].idempotencyKey).toBe("3f2b8c1e-8a3d-4b7a-9f1e-2c6d5e4f3a2b");
  });

  it("a ?service= link still preselects that service over a restored draft", async () => {
    saveDraft({ values: { ...emptyValues, fullName: "Asha Rao", service: "fashion-shows" }, consent: false, startedAt: Date.now(), idempotencyKey: "3f2b8c1e-8a3d-4b7a-9f1e-2c6d5e4f3a2b" });
    setup({ initialService: "corporate-events" });
    await screen.findByDisplayValue("Asha Rao");
    expect(screen.getByLabelText(/^Service/)).toHaveValue("corporate-events");
  });

  it("is not saved while online enquiries are off (Phase 2 mode)", async () => {
    const user = userEvent.setup();
    render(<EnquiryForm submit={vi.fn<Submitter>()} today={TODAY} />);
    await user.type(screen.getByLabelText(/^Full name/), "Asha Rao");
    expect(sessionStorage.length).toBe(0);
  });
});

describe("honeypot (TC-3.5-10)", () => {
  it("is present for bots but invisible and unreachable for people", async () => {
    const { user, view } = setup();
    const trap = view.container.querySelector<HTMLInputElement>('input[name="website"]')!;
    expect(trap).not.toBeNull();
    expect(trap).toHaveAttribute("tabindex", "-1");
    expect(trap).toHaveAttribute("autocomplete", "off");
    expect(trap.closest("[aria-hidden=true]")).not.toBeNull();
    expect(screen.queryByRole("textbox", { name: /website/i })).toBeNull();
    // Tabbing through the whole form never lands on it
    for (let i = 0; i < 40; i++) {
      await user.tab();
      expect(document.activeElement).not.toBe(trap);
    }
  });

  it("whatever a bot types is sent, so the server can drop it", async () => {
    const { user, submit, view } = setup();
    await fillRequired(user);
    await user.click(consent());
    act(() => {
      fireEvent.change(view.container.querySelector('input[name="website"]')!, { target: { value: "https://spam.example" } });
    });
    await user.click(send());
    expect(submit.mock.calls[0][1].website).toBe("https://spam.example");
  });
});
