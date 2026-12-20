import { describe, expect, it } from "vitest";
import { assertEnquiryLaunchReady, draftPolicyDemoAllowed, LEGAL_PAGES_PUBLISHED, legalPagesPublished } from "./legal";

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

  // Demo deployment (2026-12-20, owner): a private, password-protected demo may collect test enquiries.
  it("a password-protected demo may switch enquiries on under the draft policy", () => {
    expect(() => assertEnquiryLaunchReady(true, true, true, true)).not.toThrow();
    expect(() => assertEnquiryLaunchReady(true, true, true, false)).toThrow(/Privacy Policy is still a draft/);
  });

  it("the demo exception needs both the demo switch and the site password", () => {
    expect(draftPolicyDemoAllowed("true", "a-site-password")).toBe(true);
    expect(draftPolicyDemoAllowed("true", undefined)).toBe(false); // public site: never
    expect(draftPolicyDemoAllowed("true", "")).toBe(false);
    expect(draftPolicyDemoAllowed(undefined, "a-site-password")).toBe(false);
    expect(draftPolicyDemoAllowed("yes", "a-site-password")).toBe(false); // only the exact value "true"
  });

  it("the build error names the demo switch only as a demo option", () => {
    expect(() => assertEnquiryLaunchReady(true, true, true, false)).toThrow(/DEMO_ALLOW_DRAFT_POLICY/);
  });
});
