import { describe, expect, it } from "vitest";
import { emptyValues, toDraft, validateEnquiry, visibleFields } from "./validation";
import type { EnquiryValues } from "./types";

const TODAY = "2026-12-13";
const valid = (over: Partial<EnquiryValues> = {}): EnquiryValues => ({
  ...emptyValues,
  enquiryType: "event",
  fullName: "Asha Rao",
  email: "asha@company.com",
  message: "We are planning a launch event.",
  ...over,
});
const errorsFor = (over: Partial<EnquiryValues>) => validateEnquiry(valid(over), TODAY);

describe("visible fields per enquiry type (TC-2.7-04)", () => {
  it("matches the approved table", () => {
    const common = ["fullName", "email", "phone", "organisation"];
    expect(visibleFields("event")).toEqual([...common, "service", "eventDate", "eventLocation", "audienceSize", "budget", "message"]);
    expect(visibleFields("proposal")).toEqual([...common, "service", "budget", "proposalDeadline", "message"]);
    expect(visibleFields("existing-project")).toEqual([...common, "projectReference", "message"]);
    expect(visibleFields("partnership")).toEqual([...common, "partnershipType", "message"]);
    expect(visibleFields("general")).toEqual([...common, "message"]);
  });
});

describe("validation rules (TC-2.7-08/09/15)", () => {
  it("accepts a valid minimal enquiry", () => {
    expect(validateEnquiry(valid(), TODAY)).toEqual({});
  });

  it("an empty form has exactly the name, email and message errors", () => {
    expect(Object.keys(validateEnquiry({ ...emptyValues }, TODAY))).toEqual(["fullName", "email", "message"]);
  });

  it("full name: 2–100 characters after trimming", () => {
    expect(errorsFor({ fullName: " A " }).fullName).toBe("Enter your full name");
    expect(errorsFor({ fullName: "Al" }).fullName).toBeUndefined();
    expect(errorsFor({ fullName: "a".repeat(100) }).fullName).toBeUndefined();
    expect(errorsFor({ fullName: "a".repeat(101) }).fullName).toBe("Enter your full name");
  });

  it("email: basic shape, at most 254 characters", () => {
    const msg = "Enter a valid email address, like name@company.com";
    for (const bad of ["", "asha", "asha@", "asha@company", "a b@company.com", "@company.com"]) expect(errorsFor({ email: bad }).email).toBe(msg);
    expect(errorsFor({ email: "asha.rao+events@mail.company.co.in" }).email).toBeUndefined();
    expect(errorsFor({ email: `${"a".repeat(243)}@company.com` }).email).toBe(msg);
  });

  it("phone: optional; when given, allowed characters and 7–15 digits", () => {
    const msg = "Enter a valid phone number, or leave it blank";
    expect(errorsFor({ phone: "" }).phone).toBeUndefined();
    expect(errorsFor({ phone: "+91 75063 83386" }).phone).toBeUndefined();
    expect(errorsFor({ phone: "(022) 123-4567" }).phone).toBeUndefined();
    expect(errorsFor({ phone: "123456" }).phone).toBe(msg);
    expect(errorsFor({ phone: "1234567" }).phone).toBeUndefined();
    expect(errorsFor({ phone: "1".repeat(16) }).phone).toBe(msg);
    expect(errorsFor({ phone: "98765x4321" }).phone).toBe(msg);
  });

  it("message: 10–2000 characters", () => {
    const msg = "Tell us a little about your enquiry (at least 10 characters)";
    expect(errorsFor({ message: "too short" }).message).toBe(msg);
    expect(errorsFor({ message: "ten chars!" }).message).toBeUndefined();
    expect(errorsFor({ message: "a".repeat(2000) }).message).toBeUndefined();
    expect(errorsFor({ message: "a".repeat(2001) }).message).toBe("Keep your message under 2,000 characters");
  });

  it("organisation: at most 150 characters; required for partnerships", () => {
    expect(errorsFor({ organisation: "a".repeat(151) }).organisation).toBe("Keep this under 150 characters");
    expect(errorsFor({ enquiryType: "partnership" }).organisation).toBe("Enter your organisation's name");
    expect(errorsFor({ enquiryType: "partnership", organisation: "Sample Co." }).organisation).toBeUndefined();
  });

  it("dates: optional; not in the past", () => {
    const msg = "Choose a date from today onwards";
    expect(errorsFor({ eventDate: "2026-12-12" }).eventDate).toBe(msg);
    expect(errorsFor({ eventDate: TODAY }).eventDate).toBeUndefined();
    expect(errorsFor({ enquiryType: "proposal", proposalDeadline: "2020-01-01" }).proposalDeadline).toBe(msg);
    expect(errorsFor({ eventDate: "not-a-date" }).eventDate).toBe(msg);
  });

  it("other text fields: at most 150 characters", () => {
    expect(errorsFor({ eventLocation: "a".repeat(151) }).eventLocation).toBe("Keep this under 150 characters");
    expect(errorsFor({ audienceSize: "a".repeat(150) }).audienceSize).toBeUndefined();
  });

  it("TC-2.7-14: hidden fields are not validated", () => {
    expect(errorsFor({ enquiryType: "general", eventLocation: "a".repeat(500), eventDate: "2000-01-01" })).toEqual({});
  });
});

describe("payload (TC-2.7-14/22)", () => {
  it("contains only visible, non-empty fields with trimmed values and API-aligned names", () => {
    const draft = toDraft(
      valid({ fullName: "  Asha Rao ", eventLocation: " Mumbai ", projectReference: "hidden for events", phone: "" }),
    );
    expect(draft).toEqual({
      enquiryType: "event",
      fullName: "Asha Rao",
      email: "asha@company.com",
      eventLocation: "Mumbai",
      message: "We are planning a launch event.",
    });
  });

  it("drops a service that is not one of the 8 slugs", () => {
    expect(toDraft(valid({ service: "made-up" })).service).toBeUndefined();
    expect(toDraft(valid({ service: "corporate-events" })).service).toBe("corporate-events");
  });
});
