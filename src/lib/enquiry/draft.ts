import type { EnquiryType, EnquiryValues } from "./types";
import { emptyValues } from "./validation";

/**
 * Session-only storage for the enquiry form (3.5): the draft survives a reload in this tab and is cleared after
 * success; the confirmation page reads the reference from here (never from the URL). Nothing goes to localStorage.
 * Every read is checked, because anything in storage could have been changed.
 */
export type StoredDraft = { values: EnquiryValues; consent: boolean; startedAt: number; idempotencyKey: string };
export type StoredResult = { reference: string; duplicate: boolean };

const DRAFT_KEY = "exposphere.enquiry-draft";
const RESULT_KEY = "exposphere.enquiry-result";
const TYPES: EnquiryType[] = ["event", "proposal", "existing-project", "partnership", "general"];
const REFERENCE = /^EXP-\d{4}-[A-HJ-NP-Z2-9]{6}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null; // storage blocked by the browser
  }
}

function read(key: string): unknown {
  try {
    const raw = storage()?.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    storage()?.setItem(key, JSON.stringify(value));
  } catch {
    // full or blocked: the form still works, only the draft is not kept
  }
}

export function loadDraft(): StoredDraft | null {
  const data = read(DRAFT_KEY) as Partial<StoredDraft> | null;
  if (!data || typeof data !== "object" || typeof data.values !== "object" || data.values === null) return null;
  const raw = data.values as Record<string, unknown>;
  if (!TYPES.includes(raw.enquiryType as EnquiryType)) return null;
  if (typeof data.startedAt !== "number" || !Number.isFinite(data.startedAt)) return null;
  if (typeof data.idempotencyKey !== "string" || !UUID.test(data.idempotencyKey)) return null;
  const values = { ...emptyValues, enquiryType: raw.enquiryType as EnquiryType };
  for (const key of Object.keys(emptyValues) as (keyof EnquiryValues)[]) {
    if (key !== "enquiryType" && typeof raw[key] === "string") values[key] = raw[key] as string;
  }
  return { values, consent: data.consent === true, startedAt: data.startedAt, idempotencyKey: data.idempotencyKey };
}

export function saveDraft(draft: StoredDraft) {
  write(DRAFT_KEY, draft);
}

export function clearDraft() {
  try {
    storage()?.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

export function saveResult(result: StoredResult) {
  write(RESULT_KEY, result);
}

/** Kept until the tab closes, so the confirmation page still shows the reference after a refresh. */
export function loadResult(): StoredResult | null {
  return parseResult(loadResultRaw());
}

/** The stored text as is (stable between calls, for useSyncExternalStore). */
export function loadResultRaw(): string | null {
  try {
    return storage()?.getItem(RESULT_KEY) ?? null;
  } catch {
    return null;
  }
}

export function parseResult(raw: string | null): StoredResult | null {
  let data: Partial<StoredResult> | null;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
  if (!data || typeof data.reference !== "string" || !REFERENCE.test(data.reference)) return null;
  return { reference: data.reference, duplicate: data.duplicate === true };
}

/** Random version-4 UUID; also works where crypto.randomUUID is missing (plain http on a local network). */
export function newIdempotencyKey(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
