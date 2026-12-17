import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { errorMessages } from "@/content/enquiry";
import { services } from "@/content/services";
import cases from "./validation-cases.json";
import type { EnquiryValues, FieldName } from "./types";
import { emptyValues, toDraft, validateEnquiry } from "./validation";

// Phase 3 (R-7): one file of validation cases, run by the web and the backend.
describe("shared enquiry validation cases", () => {
  it.each(cases.cases.map((c) => [c.name, c] as const))("%s", (_name, c) => {
    const values = { ...emptyValues, ...c.input } as EnquiryValues;
    const errors = validateEnquiry(values, cases.today);
    const expected = Object.fromEntries(
      Object.entries(c.errors ?? {}).map(([field, key]) => [field, cases.messages[key as keyof typeof cases.messages]]),
    );
    expect(errors).toEqual(expected);
    expect(Object.keys(errors).length === 0).toBe(c.valid);
  });

  it("drops an unknown service from what is sent", () => {
    const c = cases.cases.find((x) => x.name.startsWith("unknown service"))!;
    expect(toDraft({ ...emptyValues, ...c.input } as EnquiryValues)).not.toHaveProperty("service");
  });

  // TC-5.6-06: the project context is sent exactly when the backend keeps it (a well-formed slug)
  it.each(
    cases.cases
      .filter((c): c is typeof c & { expectContextProject: string | null } => "expectContextProject" in c)
      .map((c) => [c.name, c] as const),
  )("sends the project context as the backend keeps it: %s", (_name, c) => {
    const draft = toDraft({ ...emptyValues, ...c.input } as EnquiryValues);
    expect(draft.contextProject ?? null).toBe(c.expectContextProject);
  });

  it("uses the same messages as the form", () => {
    expect(cases.messages).toEqual(errorMessages);
  });

  it("lists the same services as the site", () => {
    expect(cases.serviceSlugs).toEqual(services.map((s) => s.slug));
  });

  it("only uses known field names", () => {
    const known = new Set<string>([...Object.keys(emptyValues)]);
    for (const c of cases.cases) {
      for (const field of [...Object.keys(c.input), ...Object.keys(c.errors ?? {})]) {
        expect(known.has(field as FieldName | "enquiryType"), `${c.name}: ${field}`).toBe(true);
      }
    }
  });

  const backendCopy = join(process.cwd(), "../exposphere-backend/src/test/resources/enquiry/validation-cases.json");
  it.runIf(existsSync(backendCopy))("is identical to the backend copy", () => {
    const read = (path: string) => readFileSync(path, "utf8").replace(/\r\n/g, "\n"); // line endings may differ per checkout
    expect(read(backendCopy)).toBe(read(join(process.cwd(), "src/lib/enquiry/validation-cases.json")));
  });
});
