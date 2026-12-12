"use client";

import { Info, X } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { enquiryTypes, fieldHints, fieldLabels, statusMessages } from "@/content/enquiry";
import { services } from "@/content/services";
import type { EnquiryType, EnquiryValues, FieldErrors, FieldName, Submitter } from "@/lib/enquiry/types";
import { emptyValues, isServiceSlug, localToday, toDraft, validateEnquiry, validateField, visibleFields } from "@/lib/enquiry/validation";
import { Button, ErrorSummary, RadioGroup, Select, Spinner, TextArea, TextField } from "@/components/ui";

type Status = "idle" | "submitting" | "not-available" | "success" | "error";

type EnquiryFormProps = {
  /** Phase 2: notAvailableSubmitter. Phase 3: the API submitter. */
  submit: Submitter;
  /** Service slug from ?service=; ignored unless it is one of the 8 services. */
  initialService?: string | null;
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

export function EnquiryForm({ submit, initialService, today }: EnquiryFormProps) {
  const contextService = isServiceSlug(initialService) ? initialService : null;
  const [values, setValues] = useState<EnquiryValues>(() => ({ ...emptyValues, service: contextService ?? "" }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [noteDismissed, setNoteDismissed] = useState(false);
  const sending = useRef(false);
  const focusSummary = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const fieldId = (f: FieldName) => `${uid}-${f}`;
  const getToday = () => today ?? localToday();

  useEffect(() => {
    if (focusSummary.current) {
      focusSummary.current = false;
      summaryRef.current?.focus();
    }
  }, [errors]);

  const visible = visibleFields(values.enquiryType);
  const shownErrors = visible.filter((f) => errors[f]).map((f) => ({ id: fieldId(f), message: errors[f]! }));
  const typeInfo = enquiryTypes.find((t) => t.value === values.enquiryType)!;
  const showNote = !!contextService && !noteDismissed && values.service === contextService;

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
    try {
      const result = await submit(toDraft(values));
      setStatus(result.ok ? "success" : result.kind);
    } catch {
      setStatus("error");
    } finally {
      sending.current = false;
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (sending.current) return;
    const found = validateEnquiry(values, getToday());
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
