import { getApiBaseUrl } from "./config";

/**
 * Small helper for calling the ExpoSphere API (`/api/v1`). It never throws for network or server problems:
 * it returns a result the page can show. Messages are written for visitors; backend details are never exposed.
 */

export type ApiErrorKind = "network" | "http" | "invalid-response";

export type ApiError = {
  kind: ApiErrorKind;
  /** HTTP status for `http` errors. */
  status?: number;
  /** Safe, friendly message for visitors. */
  message: string;
  /** POST only: the server's error items (code, optional field, message), when it sent any. */
  errors?: ApiErrorItem[];
  /** POST only: seconds from a Retry-After header (429). */
  retryAfterSeconds?: number;
};

export type ApiErrorItem = { code: string; field?: string; message: string };

export type ApiResult<T> = { ok: true; status: number; data: T[] } | { ok: false; error: ApiError };

type ApiOptions = {
  /** Defaults to NEXT_PUBLIC_API_BASE_URL. */
  baseUrl?: string;
  /** Defaults to 8 seconds. */
  timeoutMs?: number;
  /** For tests. */
  fetchImpl?: typeof fetch;
  /** GET only (Next.js data cache): refresh at most every N seconds (5.4). */
  revalidate?: number;
  /** GET only: never cache (previews). */
  noStore?: boolean;
};

export const DEFAULT_TIMEOUT_MS = 8000;

const messages = {
  network: "We couldn't reach our servers. Please check your connection and try again.",
  notFound: "The requested information could not be found.",
  http: "Something went wrong on our side. Please try again later.",
  invalid: "We received an unexpected response. Please try again later.",
} as const;

type Envelope<T> = { respBody: T[] };

function isEnvelope<T>(value: unknown): value is Envelope<T> {
  return typeof value === "object" && value !== null && Array.isArray((value as { respBody?: unknown }).respBody);
}

export async function apiGet<T>(path: string, options: ApiOptions = {}): Promise<ApiResult<T>> {
  if (!path.startsWith("/")) {
    throw new Error(`API path must start with /: ${path}`);
  }
  const { timeoutMs = DEFAULT_TIMEOUT_MS, fetchImpl = fetch } = options;
  const url = `${options.baseUrl ?? getApiBaseUrl()}/api/v1${path}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetchImpl(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
      ...(options.noStore ? { cache: "no-store" as const } : {}),
      ...(options.revalidate !== undefined ? { next: { revalidate: options.revalidate } } : {}),
    });
  } catch {
    // Backend down, no connection, CORS refusal or timeout: the browser does not tell them apart reliably.
    return { ok: false, error: { kind: "network", message: messages.network } };
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    return {
      ok: false,
      error: { kind: "http", status: response.status, message: response.status === 404 ? messages.notFound : messages.http },
    };
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return { ok: false, error: { kind: "invalid-response", message: messages.invalid } };
  }
  if (!isEnvelope<T>(body)) {
    return { ok: false, error: { kind: "invalid-response", message: messages.invalid } };
  }
  return { ok: true, status: response.status, data: body.respBody };
}

function errorItems(body: unknown): ApiErrorItem[] {
  const list = typeof body === "object" && body !== null ? (body as { errors?: unknown }).errors : undefined;
  if (!Array.isArray(list)) return [];
  return list
    .filter((e): e is Record<string, unknown> => typeof e === "object" && e !== null && typeof e.code === "string")
    .map((e) => ({
      code: e.code as string,
      message: typeof e.message === "string" ? e.message : "",
      ...(typeof e.field === "string" ? { field: e.field } : {}),
    }));
}

/**
 * POST JSON to the API (3.5). Like apiGet it never throws for network or server problems; error results carry the
 * server's error items and Retry-After so the caller can show the right message. No cookies are sent.
 */
export async function apiPost<T>(path: string, body: unknown, options: ApiOptions = {}): Promise<ApiResult<T>> {
  if (!path.startsWith("/")) {
    throw new Error(`API path must start with /: ${path}`);
  }
  const { timeoutMs = DEFAULT_TIMEOUT_MS, fetchImpl = fetch } = options;
  const url = `${options.baseUrl ?? getApiBaseUrl()}/api/v1${path}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetchImpl(url, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "omit",
      signal: controller.signal,
    });
  } catch {
    return { ok: false, error: { kind: "network", message: messages.network } };
  } finally {
    clearTimeout(timer);
  }

  let parsed: unknown;
  try {
    parsed = await response.json();
  } catch {
    parsed = undefined;
  }

  if (!response.ok) {
    const retryAfter = Number.parseInt(response.headers.get("Retry-After") ?? "", 10);
    return {
      ok: false,
      error: {
        kind: "http",
        status: response.status,
        message: messages.http,
        errors: errorItems(parsed),
        ...(Number.isFinite(retryAfter) && retryAfter > 0 ? { retryAfterSeconds: retryAfter } : {}),
      },
    };
  }
  if (!isEnvelope<T>(parsed)) {
    return { ok: false, error: { kind: "invalid-response", message: messages.invalid } };
  }
  return { ok: true, status: response.status, data: parsed.respBody };
}
