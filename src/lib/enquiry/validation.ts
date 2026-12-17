import { errorMessages as m } from "@/content/enquiry";
import { services } from "@/content/services";
import type { EnquiryDraft, EnquiryType, EnquiryValues, FieldErrors, FieldName, OptionalField } from "./types";

// Pure validation rules (2.7). Phase 3 server validation mirrors them.
const common: FieldName[] = ["fullName", "email", "phone", "organisation"];
const byType: Record<EnquiryType, FieldName[]> = {
  event: ["service", "eventDate", "eventLocation", "audienceSize", "budget"],
  proposal: ["service", "budget", "proposalDeadline"],
  "existing-project": ["projectReference"],
  partnership: ["partnershipType"],
  general: [],
};

export function visibleFields(type: EnquiryType): FieldName[] {
  return [...common, ...byType[type], "message"];
}

export const emptyValues: EnquiryValues = {
  enquiryType: "event",
  fullName: "",
  email: "",
  phone: "",
  organisation: "",
  service: "",
  eventDate: "",
  eventLocation: "",
  audienceSize: "",
  budget: "",
  proposalDeadline: "",
  projectReference: "",
  partnershipType: "",
  message: "",
  contextProject: "",
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS = /^[0-9 +\-()]+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Project slug rule, as in the backend (Flyway V5 / V7). */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const serviceSlugs = new Set(services.map((s) => s.slug));

export const isServiceSlug = (slug: string | null | undefined): slug is string => !!slug && serviceSlugs.has(slug);

/** `today` is the visitor's local date as YYYY-MM-DD. */
export function validateField(field: FieldName, values: EnquiryValues, today: string): string | undefined {
  const v = values[field].trim();
  switch (field) {
    case "fullName":
      return v.length < 2 || v.length > 100 ? m.fullName : undefined;
    case "email":
      return v.length > 254 || !EMAIL.test(v) ? m.email : undefined;
    case "phone": {
      if (!v) return undefined;
      const digits = v.replace(/\D/g, "").length;
      return !PHONE_CHARS.test(v) || digits < 7 || digits > 15 ? m.phone : undefined;
    }
    case "organisation":
      if (values.enquiryType === "partnership" && !v) return m.organisationRequired;
      return v.length > 150 ? m.tooLong : undefined;
    case "message":
      if (v.length < 10) return m.messageShort;
      return v.length > 2000 ? m.messageLong : undefined;
    case "eventDate":
    case "proposalDeadline":
      if (!v) return undefined;
      return !DATE.test(v) || v < today ? m.pastDate : undefined;
    case "service":
      return undefined; // invalid values are dropped from the payload
    default:
      return v.length > 150 ? m.tooLong : undefined;
  }
}

export function validateEnquiry(values: EnquiryValues, today: string): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of visibleFields(values.enquiryType)) {
    const error = validateField(field, values, today);
    if (error) errors[field] = error;
  }
  return errors;
}

export function toDraft(values: EnquiryValues): EnquiryDraft {
  const draft: EnquiryDraft = {
    enquiryType: values.enquiryType,
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    message: values.message.trim(),
  };
  for (const field of visibleFields(values.enquiryType)) {
    if (field === "fullName" || field === "email" || field === "message") continue;
    const v = values[field].trim();
    if (!v) continue;
    if (field === "service" && !isServiceSlug(v)) continue;
    draft[field as OptionalField] = v;
  }
  const project = values.contextProject.trim();
  if (project.length <= 120 && SLUG.test(project)) draft.contextProject = project;
  // Keep the key order type → name → email → optional fields → message.
  const { message, ...rest } = draft;
  return { ...rest, message };
}

/** Local date as YYYY-MM-DD. */
export function localToday(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
