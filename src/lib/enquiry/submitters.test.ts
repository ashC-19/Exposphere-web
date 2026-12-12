import { describe, expect, it, vi } from "vitest";
import { notAvailableSubmitter } from "./submitters";

describe("Phase 2 submitter (TC-2.7-18)", () => {
  it("never reports success and makes no network request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(notAvailableSubmitter({ enquiryType: "general", fullName: "A B", email: "a@b.co", message: "1234567890" })).resolves.toEqual({
      ok: false,
      kind: "not-available",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
