import { afterEach, describe, expect, it } from "vitest";
import { trackEvent } from "./analytics";

/** Sub-module 3.5: analytics hook, ready for GA4/GTM in Phase 6 (TC-3.5-11). */
type DataLayerWindow = Window & { dataLayer?: unknown[] };

afterEach(() => {
  delete (window as DataLayerWindow).dataLayer;
});

describe("trackEvent", () => {
  it("pushes the event to the data layer", () => {
    trackEvent("enquiry_submitted", { enquiry_type: "event", service: "corporate-events", duplicate: false });
    expect((window as DataLayerWindow).dataLayer).toEqual([
      { event: "enquiry_submitted", enquiry_type: "event", service: "corporate-events", duplicate: false },
    ]);
  });

  it("keeps earlier entries", () => {
    (window as DataLayerWindow).dataLayer = [{ event: "gtm.js" }];
    trackEvent("enquiry_submitted");
    expect((window as DataLayerWindow).dataLayer).toHaveLength(2);
  });
});
