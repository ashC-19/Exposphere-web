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
};

export type ApiResult<T> = { ok: true; status: number; data: T[] } | { ok: false; error: ApiError };

type ApiOptions = {
  /** Defaults to NEXT_PUBLIC_API_BASE_URL. */
  baseUrl?: string;
  /** Defaults to 8 seconds. */
  timeoutMs?: number;
  /** For tests. */
  fetchImpl?: typeof fetch;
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
