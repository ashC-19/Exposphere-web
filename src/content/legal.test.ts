import { describe, expect, it } from "vitest";
import { privacy, terms } from "./legal";
import { site } from "./site";

const allText = (doc: typeof privacy) => [doc.intro, ...doc.sections.flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.list ?? [])])].join("\n");

describe("legal drafts (TC-16-09)", () => {
  it.each([["privacy", privacy], ["terms", terms]] as const)("%s uses the verified company and contact details", (_, doc) => {
    const text = allText(doc);
    expect(text).toContain(site.legalName);
    expect(text).toContain(site.contact.email);
    expect(text).toContain(site.contact.address);
  });

  it.each([["privacy", privacy], ["terms", terms]] as const)("%s marks every unknown fact as a labelled placeholder", (_, doc) => {
    const text = allText(doc);
    expect(text).not.toMatch(/\b(TBD|TODO|XXX|lorem)\b/i);
    for (const m of text.match(/\[[^\]]*\]/g) ?? []) expect(m).toMatch(/^\[PLACEHOLDER: [^\]]+\]$/);
    expect(doc.placeholder).toBe(true);
  });

  it("privacy policy covers what the site actually collects (the enquiry form fields)", () => {
    const text = allText(privacy);
    for (const field of ["name", "email address", "phone number", "organisation", "message"]) expect(text).toMatch(new RegExp(field, "i"));
    expect(text).toMatch(/Digital Personal Data Protection Act, 2023/);
    expect(text).toMatch(/Grievance Officer/);
  });
});
