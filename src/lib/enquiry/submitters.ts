import { apiPost } from "@/lib/api";
import type { FieldErrors, FieldName, Submitter } from "./types";

/** Phase 2 and whenever online enquiries are off: no network request; never reports success. */
export const notAvailableSubmitter: Submitter = async () => ({ ok: false, kind: "not-available" });

const FORM_FIELDS: ReadonlySet<string> = new Set<FieldName | "consent">([
  "fullName", "email", "message", "phone", "organisation", "service", "eventDate", "eventLocation",
  "audienceSize", "budget", "proposalDeadline", "projectReference", "partnershipType", "consent",
]);

const DEFAULT_RETRY_AFTER_SECONDS = 600;

type Options = Parameters<typeof apiPost>[2];

/**
 * Sends the enquiry to POST /api/v1/enquiries (3.5) and turns the answer into what the form shows.
 * Field errors only for fields the visitor can correct; anything else is a general "try again" error.
 */
export function createApiSubmitter(options?: Options): Submitter {
  return async (draft, extras) => {
    const result = await apiPost<{ reference?: unknown; duplicate?: unknown }>("/enquiries", { ...draft, ...extras }, options);
    if (result.ok) {
      const body = result.data[0];
      if (typeof body?.reference !== "string") return { ok: false, kind: "error" };
      return { ok: true, reference: body.reference, duplicate: body.duplicate === true };
    }
    const { status, errors = [], retryAfterSeconds } = result.error;
    const codes = errors.map((e) => e.code);
    if (status === 429) return { ok: false, kind: "rate-limited", retryAfterSeconds: retryAfterSeconds ?? DEFAULT_RETRY_AFTER_SECONDS };
    if (status === 503 && codes.includes("ENQ_503")) return { ok: false, kind: "not-available" };
    if (status === 400 && codes.includes("ENQ_400")) return { ok: false, kind: "too-fast" };
    if (status === 400) {
      const fieldErrors: FieldErrors = {};
      for (const e of errors) {
        if (e.code === "VAL_001" && e.field && FORM_FIELDS.has(e.field)) {
          fieldErrors[e.field as keyof FieldErrors] = e.message;
        }
      }
      if (Object.keys(fieldErrors).length > 0) return { ok: false, kind: "invalid", fieldErrors };
    }
    return { ok: false, kind: "error" };
  };
}

export const apiSubmitter: Submitter = createApiSubmitter();
