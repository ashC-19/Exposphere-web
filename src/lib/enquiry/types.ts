// Enquiry data shapes. Field names are aligned with the Phase 3 API (to be confirmed there).
export type EnquiryType = "event" | "proposal" | "existing-project" | "partnership" | "general";

export type OptionalField =
  | "phone"
  | "organisation"
  | "service"
  | "eventDate"
  | "eventLocation"
  | "audienceSize"
  | "budget"
  | "proposalDeadline"
  | "projectReference"
  | "partnershipType";

export type FieldName = "fullName" | "email" | "message" | OptionalField;

/** Everything the form holds, including fields hidden by the current type (kept when switching back). */
export type EnquiryValues = { enquiryType: EnquiryType } & Record<FieldName, string>;

/** What is sent: the type, required fields and only the visible, non-empty optional fields (trimmed). */
export type EnquiryDraft = {
  enquiryType: EnquiryType;
  fullName: string;
  email: string;
  message: string;
} & Partial<Record<OptionalField, string>>;

export type SubmitResult = { ok: true } | { ok: false; kind: "not-available" | "error" };

export type Submitter = (draft: EnquiryDraft) => Promise<SubmitResult>;

export type FieldErrors = Partial<Record<FieldName, string>>;
