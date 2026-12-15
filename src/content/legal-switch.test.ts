import { describe, expect, it } from "vitest";
import { assertEnquiryLaunchReady, LEGAL_PAGES_PUBLISHED, legalPagesPublished } from "./legal";

/** Sub-module 3.5 (Q-3.5-1): the legal pages are published together with the enquiry switch. */
describe("legal pages and the enquiry switch", () => {
  it("are published when enquiries are switched on", () => {
    expect(LEGAL_PAGES_PUBLISHED).toBe(false);
    expect(legalPagesPublished(false)).toBe(false);
    expect(legalPagesPublished(true)).toBe(true);
  });

  it("a production build with enquiries on stops while the Privacy Policy is a draft", () => {
    expect(() => assertEnquiryLaunchReady(true, true, true)).toThrow(/Privacy Policy is still a draft/);
    expect(() => assertEnquiryLaunchReady(true, true, false)).not.toThrow();
    expect(() => assertEnquiryLaunchReady(true, false, true)).not.toThrow(); // development
    expect(() => assertEnquiryLaunchReady(false, true, true)).not.toThrow(); // switch off
  });
});
