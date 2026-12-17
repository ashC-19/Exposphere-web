"use client";

import Link from "next/link";
import { Info, X } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { consentLabel, enquiryTypes, errorMessages, fieldHints, fieldLabels, statusMessages } from "@/content/enquiry";
import { services } from "@/content/services";
import { trackEvent } from "@/lib/analytics";
import { clearDraft, loadDraft, newIdempotencyKey, saveDraft as storeDraft } from "@/lib/enquiry/draft";
import type { EnquiryType, EnquiryValues, FieldErrors, FieldName, Submitter } from "@/lib/enquiry/types";
import { emptyValues, isServiceSlug, localToday, toDraft, validateEnquiry, validateField, visibleFields } from "@/lib/enquiry/validation";
import { Button, Checkbox, ErrorSummary, RadioGroup, Select, Spinner, TextArea, TextField } from "@/components/ui";

type Status = "idle" | "submitting" | "not-available" | "success" | "error" | "rate-limited" | "too-fast";

/** "9 minutes", "1 minute", "24 hours" (same rounding as the API's message). */
function waitText(seconds: number): string {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  if (minutes >= 120) return `${Math.ceil(minutes / 60)} hours`;
  return minutes === 1 ? "1 minute" : `${minutes} minutes`;
}

/** How long the form has been open, in ms (outside the component: reading the clock is not part of rendering). */
function elapsedSince(start: number | null): number {
  const now = Date.now();
  return Math.max(0, now - (start ?? now));
}

type EnquiryFormProps = {
  /** notAvailableSubmitter while online enquiries are off; the API submitter when on (3.5). */
  submit: Submitter;
  /** 3.5: show the required consent box (only when the Privacy Policy is published). */
  requireConsent?: boolean;
  /** 3.5: keep a draft in this tab's sessionStorage, cleared after success. */
  saveDraft?: boolean;
  /** 3.5: called after a stored (or already stored) enquiry, e.g. to open the confirmation page. */
  onSuccess?: (result: { reference: string; duplicate: boolean }) => void;
  /** Service slug from ?service=; ignored unless it is one of the 8 services. */
  initialService?: string | null;
  /** Project slug from ?project= (5.6); ignored unless it is one of `projects`. */
  initialProject?: string | null;
  /** The case studies the site shows (empty while Our Work is not live). */
  projects?: { slug: string; title: string }[];
  /** Local date (YYYY-MM-DD) for date checks; defaults to the visitor's today. */
  today?: string;
};

const textFields: { field: FieldName; type?: "text" | "email" | "tel" | "date"; autoComplete?: string }[] = [
  { field: "fullName", autoComplete: "name" },
  { field: "email", type: "email", autoComplete: "email" },
  { field: "phone", type: "tel", autoComplete: "tel" },
  { field: "organisation", autoComplete: "organization" },
  { field: "eventDate", type: "date" },
  { field: "eventLocation" },
  { field: "audienceSize" },
  { field: "budget" },
  { field: "proposalDeadline", type: "date" },
  { field: "projectReference" },
  { field: "partnershipType" },
];

const serviceOptions = services.map((s) => ({ value: s.slug, label: s.name }));
const count = (n: number) => n.toLocaleString("en-US");

export function EnquiryForm({
  submit,
  initialService,
  initialProject,
  projects = [],
  today,
  requireConsent = false,
  saveDraft = false,
  onSuccess,
}: EnquiryFormProps) {
  const contextService = isServiceSlug(initialService) ? initialService : null;
  const contextProject = projects.find((p) => p.slug === initialProject) ?? null;
  const [values, setValues] = useState<EnquiryValues>(() => ({
    ...emptyValues,
    service: contextService ?? "",
    contextProject: contextProject?.slug ?? "",
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [noteDismissed, setNoteDismissed] = useState(false);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot (3.3/3.5): people never see or fill it
  const [retryAfter, setRetryAfter] = useState(0);
  const startedAt = useRef<number | null>(null);
  const idempotencyKey = useRef<string | null>(null);
  // State, not a ref: saving may only start in a render that already holds the restored draft. Otherwise the first
  // save writes the still-empty form over the draft (and React's development double mount then reads that back).
  const [draftLoaded, setDraftLoaded] = useState(false);
  const sending = useRef(false);
  const focusSummary = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const fieldId = (f: FieldName) => `${uid}-${f}`;
  const consentId = `${uid}-consent`;
  const getToday = () => today ?? localToday();
  const key = () => (idempotencyKey.current ??= newIdempotencyKey());

  // Start time for the minimum fill time (3.3), and the tab's saved draft (3.5). A restored draft keeps its own start
  // time and key (R-2), so reloading neither looks like a bot nor creates a second enquiry. A ?service= link wins.
  useEffect(() => {
    const draft = saveDraft ? loadDraft() : null;
    if (draft) {
      startedAt.current = draft.startedAt;
      idempotencyKey.current = draft.idempotencyKey;
      // Restoring from sessionStorage must wait until after hydration (the server has no draft), so it happens here once.
      /* eslint-disable react-hooks/set-state-in-effect */
      // The address decides the project (5.6): a draft never brings back a project the visitor did not come from.
      const restored = { ...emptyValues, ...draft.values, contextProject: contextProject?.slug ?? "" };
      setValues(contextService ? { ...restored, service: contextService } : restored);
      setConsent(draft.consent);
    } else {
      startedAt.current = Date.now();
    }
    setDraftLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    // Runs once on mount: later prop changes must not replace what the visitor typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!saveDraft || !draftLoaded) return;
    storeDraft({ values, consent, startedAt: startedAt.current ?? Date.now(), idempotencyKey: key() });
  }, [values, consent, saveDraft, draftLoaded]);

  useEffect(() => {
    if (focusSummary.current) {
      focusSummary.current = false;
      summaryRef.current?.focus();
    }
  }, [errors]);

  const visible = visibleFields(values.enquiryType);
  const shownErrors = [
    ...visible.filter((f) => errors[f]).map((f) => ({ id: fieldId(f), message: errors[f]! })),
    ...(requireConsent && errors.consent ? [{ id: consentId, message: errors.consent }] : []),
  ];
  const typeInfo = enquiryTypes.find((t) => t.value === values.enquiryType)!;
  const showNote = !!contextService && !noteDismissed && values.service === contextService;
  const showProject = !!contextProject && values.contextProject === contextProject.slug;

  // After a failed submit, fields shown as invalid are re-checked live (on change and blur).
  const recheck = (field: FieldName, next: EnquiryValues) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const copy = { ...current };
      const error = validateField(field, next, getToday());
      if (error) copy[field] = error;
      else delete copy[field];
      return copy;
    });
  };

  const update = (field: FieldName, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    recheck(field, next);
  };

  const send = async () => {
    if (sending.current) return;
    sending.current = true;
    setStatus("submitting");
    const draft = toDraft(values);
    try {
      const fillTimeMs = elapsedSince(startedAt.current);
      const result = await submit(draft, { consent, idempotencyKey: key(), website, fillTimeMs });
      if (result.ok) {
        const duplicate = result.duplicate === true;
        // No personal data in analytics (3.5): type, service slug and whether it was a repeat only.
        trackEvent("enquiry_submitted", { enquiry_type: draft.enquiryType, service: draft.service ?? "none", duplicate });
        if (saveDraft) clearDraft();
        idempotencyKey.current = null;
        if (onSuccess && result.reference) {
          onSuccess({ reference: result.reference, duplicate }); // the button stays busy while the next page opens
        } else {
          setStatus("success");
        }
      } else if (result.kind === "invalid") {
        const fields = Object.fromEntries(
          Object.entries(result.fieldErrors).filter(([f]) => visible.includes(f as FieldName) || (f === "consent" && requireConsent)),
        ) as FieldErrors;
        if (Object.keys(fields).length === 0) {
          setStatus("error");
        } else {
          setErrors(fields);
          focusSummary.current = true;
          setStatus("idle");
        }
      } else if (result.kind === "rate-limited") {
        setRetryAfter(result.retryAfterSeconds);
        setStatus("rate-limited");
      } else {
        setStatus(result.kind);
      }
    } catch {
      setStatus("error");
    } finally {
      sending.current = false;
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (sending.current) return;
    const found: FieldErrors = validateEnquiry(values, getToday());
    if (requireConsent && !consent) found.consent = errorMessages.consent;
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusSummary.current = true;
      setStatus("idle");
      return;
    }
    void send();
  };

  const fieldProps = (field: FieldName) => ({
    id: fieldId(field),
    name: field,
    value: values[field],
    error: errors[field],
    onChange: (e: { target: { value: string } }) => update(field, e.target.value),
    onBlur: () => recheck(field, values),
  });

  const isRequired = (field: FieldName) =>
    field === "fullName" || field === "email" || field === "message" || (field === "organisation" && values.enquiryType === "partnership");

  return (
    <form aria-label="Enquiry form" noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <p className="text-small text-slate-on-light">* required</p>
      <ErrorSummary ref={summaryRef} errors={shownErrors} />

      <RadioGroup
        legend="Enquiry type"
        name="enquiryType"
        required
        value={values.enquiryType}
        options={enquiryTypes.map(({ value, label }) => ({ value, label }))}
        onChange={(v) => setValues({ ...values, enquiryType: v as EnquiryType })}
      />

      {showProject && (
        <div className="flex items-center justify-between gap-3 rounded-control bg-ivory px-4 py-2 text-small">
          <p>
            About: <strong>{contextProject.title}</strong>
          </p>
          <button
            type="button"
            aria-label={`Remove project: ${contextProject.title}`}
            onClick={() => setValues({ ...values, contextProject: "" })}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-control"
          >
            <X aria-hidden="true" size={18} strokeWidth={1.75} />
          </button>
        </div>
      )}

      {showNote && (
        <div className="flex items-center justify-between gap-3 rounded-control bg-ivory px-4 py-2 text-small">
          <p>
            You&apos;re enquiring about: <strong>{services.find((s) => s.slug === contextService)!.name}</strong>
          </p>
          <button
            type="button"
            aria-label="Remove service selection"
            onClick={() => {
              setNoteDismissed(true);
              setValues({ ...values, service: "" });
            }}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-control"
          >
            <X aria-hidden="true" size={18} strokeWidth={1.75} />
          </button>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {visible.includes("service") && (
          <Select
            label={fieldLabels.service}
            placeholder="Select a service"
            options={serviceOptions}
            className="md:col-span-2"
            {...fieldProps("service")}
          />
        )}
        {textFields
          .filter(({ field }) => visible.includes(field))
          .map(({ field, type, autoComplete }) => (
            <TextField
              key={field}
              label={fieldLabels[field as keyof typeof fieldLabels]}
              hint={fieldHints[field]}
              type={type}
              autoComplete={autoComplete}
              required={isRequired(field)}
              {...fieldProps(field)}
            />
          ))}
        <TextArea
          label={typeInfo.messageLabel}
          hint={`${count(values.message.length)} / 2,000 characters`}
          required
          rows={6}
          className="md:col-span-2"
          {...fieldProps("message")}
        />
      </div>

      {requireConsent && (
        <Checkbox
          id={consentId}
          name="consent"
          required
          checked={consent}
          error={errors.consent}
          onChange={(e) => {
            setConsent(e.target.checked);
            if (e.target.checked && errors.consent) {
              setErrors((current) => {
                const copy = { ...current };
                delete copy.consent;
                return copy;
              });
            }
          }}
          label={
            <>
              {consentLabel.before}{" "}
              <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
                {consentLabel.link}
                <span className="sr-only"> (opens in a new tab)</span>
              </Link>{" "}
              {consentLabel.after}
            </>
          }
        />
      )}

      {/* Honeypot (3.3): off-screen, hidden from assistive technology and out of the tab order. Bots fill it in. */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-[10000px] top-auto size-px overflow-hidden">
        <label htmlFor={`${uid}-website`}>Website (leave this empty)</label>
        <input
          id={`${uid}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="flex flex-col items-start gap-4">
        <Button type="submit" arrow={status !== "submitting"} disabled={status === "submitting"}>
          {status === "submitting" ? (
            <>
              <Spinner label="Sending" /> Sending…
            </>
          ) : (
            "Send enquiry"
          )}
        </Button>
        <div role="status" aria-live="polite" className="w-full">
          {status === "not-available" && (
            <p className="flex items-start gap-2 rounded-control border border-midnight/15 bg-ivory p-4 text-body">
              <Info aria-hidden="true" size={20} strokeWidth={1.75} className="mt-0.5 shrink-0" />
              {statusMessages.notAvailable}
            </p>
          )}
          {status === "success" && <p className="rounded-control bg-ivory p-4 text-body">{statusMessages.success}</p>}
          {status === "rate-limited" && (
            <p className="rounded-control border-2 border-error p-4 text-body">{statusMessages.rateLimited(waitText(retryAfter))}</p>
          )}
          {status === "too-fast" && (
            <p className="flex items-start gap-2 rounded-control border border-midnight/15 bg-ivory p-4 text-body">
              <Info aria-hidden="true" size={20} strokeWidth={1.75} className="mt-0.5 shrink-0" />
              {statusMessages.tooFast}
            </p>
          )}
          {status === "error" && (
            <div className="flex flex-col items-start gap-3 rounded-control border-2 border-error p-4">
              <p className="text-body">{statusMessages.error}</p>
              <Button type="button" variant="secondary" onClick={() => void send()}>
                Try again
              </Button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
