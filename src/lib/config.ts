/**
 * The one place that reads the app's environment configuration.
 * NEXT_PUBLIC_ values are built into the browser bundle: never put secrets in them.
 */

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

/** Backend base URL, e.g. http://localhost:8080 (no trailing slash). */
export function getApiBaseUrl(raw: string | undefined = process.env.NEXT_PUBLIC_API_BASE_URL): string {
  const value = raw?.trim() ?? "";
  let url: URL | undefined;
  try {
    url = new URL(value);
  } catch {
    url = undefined;
  }
  if (!url || (url.protocol !== "http:" && url.protocol !== "https:")) {
    throw new ConfigError(
      "NEXT_PUBLIC_API_BASE_URL is not set or invalid. Copy .env.example to .env.local and set it, " +
        "e.g. NEXT_PUBLIC_API_BASE_URL=http://localhost:8080",
    );
  }
  return value.replace(/\/+$/, "");
}

/**
 * A server-only count setting (Q-5.0-3 thresholds, 5.6): a whole number of 1 or more, or the default when unset.
 * A bad value stops the build or server with a clear message instead of hiding or showing pages by accident.
 */
export function countSetting(name: string, raw: string | undefined, fallback: number): number {
  const value = raw?.trim() ?? "";
  if (value === "") return fallback;
  if (!/^\d+$/.test(value) || Number(value) < 1) throw new ConfigError(`${name} must be a whole number of 1 or more (got "${value}").`);
  return Number(value);
}

/**
 * Online enquiries (3.5): NEXT_PUBLIC_ENQUIRIES_ENABLED=true sends the form to the API and publishes the legal pages.
 * Off by default; switch on only together with the backend's ENQUIRIES_ENABLED and an approved Privacy Policy.
 */
export function isEnquiriesEnabled(raw: string | undefined = process.env.NEXT_PUBLIC_ENQUIRIES_ENABLED): boolean {
  return raw?.trim().toLowerCase() === "true";
}
