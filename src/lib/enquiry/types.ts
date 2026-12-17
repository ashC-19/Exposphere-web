// Enquiry data shapes. Field names match the Phase 3 API (POST /api/v1/enquiries).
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
export type EnquiryValues = { enquiryType: EnquiryType } & Record<FieldName, string> & {
  /** Slug of the case study the visitor came from (5.6): set from ?project=, never typed, never an error. */
  contextProject: string;
};

/** What is sent: the type, required fields and only the visible, non-empty optional fields (trimmed). */
export type EnquiryDraft = {
  enquiryType: EnquiryType;
  fullName: string;
  email: string;
  message: string;
  contextProject?: string;
} & Partial<Record<OptionalField, string>>;

/** Sent with every draft (3.5): consent, a key that makes retries safe, the honeypot and how long the form was open. */
export type SubmitExtras = { consent: boolean; idempotencyKey: string; website: string; fillTimeMs: number };

export type SubmitResult =
  | { ok: true; reference?: string; duplicate?: boolean }
  | { ok: false; kind: "not-available" | "error" | "too-fast" }
  | { ok: false; kind: "invalid"; fieldErrors: FieldErrors }
  | { ok: false; kind: "rate-limited"; retryAfterSeconds: number };

export type Submitter = (draft: EnquiryDraft, extras: SubmitExtras) => Promise<SubmitResult>;

/** Form errors: the fields plus the consent box (3.5). */
export type FieldErrors = Partial<Record<FieldName | "consent", string>>;
