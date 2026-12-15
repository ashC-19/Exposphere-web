import { describe, expect, it, vi } from "vitest";
import { createApiSubmitter, notAvailableSubmitter } from "./submitters";
import type { EnquiryDraft, SubmitExtras } from "./types";

const draft: EnquiryDraft = { enquiryType: "general", fullName: "A B", email: "a@b.co", message: "1234567890" };
const extras: SubmitExtras = { consent: true, idempotencyKey: "3f2b8c1e-8a3d-4b7a-9f1e-2c6d5e4f3a2b", website: "", fillTimeMs: 12_000 };

describe("Phase 2 submitter (TC-2.7-18)", () => {
  it("never reports success and makes no network request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(notAvailableSubmitter(draft, extras)).resolves.toEqual({ ok: false, kind: "not-available" });
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});

/** Sub-module 3.5: what the API's answers mean for the form (TC-3.5-02 to 06). */
describe("API submitter", () => {
  const reply = (status: number, body: unknown, headers: Record<string, string> = {}) =>
    vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } }));
  const errors = (...items: { code: string; field?: string; message: string }[]) => ({ status: "x", respBody: [], errors: items, message: "x" });
  const submitWith = (fetchImpl: ReturnType<typeof vi.fn>) =>
    createApiSubmitter({ baseUrl: "http://api.test", fetchImpl: fetchImpl as unknown as typeof fetch })(draft, extras);

  it("TC-3.5-02: sends the draft with consent, key, honeypot and fill time; returns the reference", async () => {
    const fetchImpl = reply(201, { status: "201", respBody: [{ reference: "EXP-2612-AAAAAA", duplicate: false }], errors: [], message: "ok" });
    await expect(submitWith(fetchImpl)).resolves.toEqual({ ok: true, reference: "EXP-2612-AAAAAA", duplicate: false });
    expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toEqual({ ...draft, ...extras });
  });

  it("TC-3.5-03: a duplicate is still a success, with the original reference", async () => {
    const fetchImpl = reply(200, { status: "200", respBody: [{ reference: "EXP-2612-AAAAAA", duplicate: true }], errors: [], message: "ok" });
    await expect(submitWith(fetchImpl)).resolves.toEqual({ ok: true, reference: "EXP-2612-AAAAAA", duplicate: true });
  });

  it("TC-3.5-04: field errors are mapped to the form's fields", async () => {
    const fetchImpl = reply(400, errors(
      { code: "VAL_001", field: "email", message: "Enter a valid email address, like name@company.com" },
      { code: "VAL_001", field: "consent", message: "Please agree to the Privacy Policy to send your enquiry" },
    ));
    await expect(submitWith(fetchImpl)).resolves.toEqual({
      ok: false,
      kind: "invalid",
      fieldErrors: {
        email: "Enter a valid email address, like name@company.com",
        consent: "Please agree to the Privacy Policy to send your enquiry",
      },
    });
  });

  it("TC-3.5-04: errors the visitor cannot fix are a general error", async () => {
    await expect(submitWith(reply(400, errors({ code: "VAL_001", field: "idempotencyKey", message: "x" })))).resolves.toEqual({ ok: false, kind: "error" });
    await expect(submitWith(reply(400, errors({ code: "REQ_001", message: "Malformed" })))).resolves.toEqual({ ok: false, kind: "error" });
  });

  it("TC-3.3-07: too fast asks the visitor to send again", async () => {
    await expect(submitWith(reply(400, errors({ code: "ENQ_400", message: "x" })))).resolves.toEqual({ ok: false, kind: "too-fast" });
  });

  it("TC-3.5-06: rate limited carries the wait from Retry-After", async () => {
    await expect(submitWith(reply(429, errors({ code: "REQ_429", message: "x" }), { "Retry-After": "540" }))).resolves.toEqual({
      ok: false,
      kind: "rate-limited",
      retryAfterSeconds: 540,
    });
    await expect(submitWith(reply(429, errors({ code: "REQ_429", message: "x" })))).resolves.toEqual({
      ok: false,
      kind: "rate-limited",
      retryAfterSeconds: 600,
    });
  });

  it("switched off on the server: the not-active notice", async () => {
    await expect(submitWith(reply(503, errors({ code: "ENQ_503", message: "x" })))).resolves.toEqual({ ok: false, kind: "not-available" });
  });

  it("TC-3.5-05: database down, server error, odd answers and no connection are general errors", async () => {
    await expect(submitWith(reply(503, errors({ code: "GEN_503", message: "x" })))).resolves.toEqual({ ok: false, kind: "error" });
    await expect(submitWith(reply(500, errors({ code: "GEN_500", message: "x" })))).resolves.toEqual({ ok: false, kind: "error" });
    await expect(submitWith(reply(201, { status: "201", respBody: [], errors: [], message: "ok" }))).resolves.toEqual({ ok: false, kind: "error" });
    await expect(submitWith(vi.fn().mockRejectedValue(new TypeError("Failed")))).resolves.toEqual({ ok: false, kind: "error" });
  });
});
