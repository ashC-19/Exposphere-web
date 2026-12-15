import { afterEach, describe, expect, it } from "vitest";
import { emptyValues } from "./validation";
import { clearDraft, loadDraft, loadResult, newIdempotencyKey, saveDraft, saveResult } from "./draft";

/** Sub-module 3.5: draft kept for this tab only (TC-3.5-08, 12) and the reference hand-off (TC-3.5-09). */
afterEach(() => {
  sessionStorage.clear();
  localStorage.clear();
});

const draft = {
  values: { ...emptyValues, fullName: "Asha Rao", email: "asha@company.com" },
  consent: true,
  startedAt: 1_765_000_000_000,
  idempotencyKey: "3f2b8c1e-8a3d-4b7a-9f1e-2c6d5e4f3a2b",
};

describe("session draft", () => {
  it("TC-3.5-08: survives in sessionStorage, never in localStorage", () => {
    saveDraft(draft);
    expect(loadDraft()).toEqual(draft);
    expect(localStorage.length).toBe(0);
  });

  it("TC-3.5-12: keeps the original start time", () => {
    saveDraft(draft);
    saveDraft({ ...loadDraft()!, values: { ...draft.values, message: "More text" } });
    expect(loadDraft()!.startedAt).toBe(1_765_000_000_000);
  });

  it("is cleared after success", () => {
    saveDraft(draft);
    clearDraft();
    expect(loadDraft()).toBeNull();
  });

  it("ignores damaged or foreign data", () => {
    sessionStorage.setItem("exposphere.enquiry-draft", "{not json");
    expect(loadDraft()).toBeNull();
    sessionStorage.setItem("exposphere.enquiry-draft", JSON.stringify({ values: { enquiryType: "hack" }, startedAt: "x" }));
    expect(loadDraft()).toBeNull();
  });

  it("keeps only known fields with text values", () => {
    sessionStorage.setItem(
      "exposphere.enquiry-draft",
      JSON.stringify({ ...draft, values: { ...draft.values, fullName: 42, injected: "x" } }),
    );
    const loaded = loadDraft()!;
    expect(loaded.values.fullName).toBe("");
    expect(loaded.values).not.toHaveProperty("injected");
  });
});

describe("result hand-off", () => {
  it("TC-3.5-09: the confirmation page reads the reference, also after a refresh", () => {
    saveResult({ reference: "EXP-2612-AAAAAA", duplicate: false });
    expect(loadResult()).toEqual({ reference: "EXP-2612-AAAAAA", duplicate: false });
    expect(loadResult()).toEqual({ reference: "EXP-2612-AAAAAA", duplicate: false });
    expect(localStorage.length).toBe(0);
  });

  it("refuses anything that is not a reference", () => {
    sessionStorage.setItem("exposphere.enquiry-result", JSON.stringify({ reference: "<img src=x>", duplicate: false }));
    expect(loadResult()).toBeNull();
  });
});

describe("idempotency key", () => {
  it("is a random UUID", () => {
    const a = newIdempotencyKey();
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(newIdempotencyKey()).not.toBe(a);
  });
});
