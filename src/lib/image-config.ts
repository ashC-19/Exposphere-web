/**
 * Image optimiser settings for media served by the backend (5.4). Only `/media/` files on the API origin are allowed,
 * without query strings (signed preview images skip the optimiser). AVIF and WebP are served.
 * `dangerouslyAllowLocalIP` lets the optimiser fetch from a backend on this computer: only for a localhost API
 * (development and E2E), never for a hosted one.
 */
type RemotePattern = { protocol: "http" | "https"; hostname: string; port: string; pathname: string; search: string };

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function mediaImageConfig(apiBaseUrl: string | undefined) {
  let url: URL | null = null;
  try {
    url = apiBaseUrl ? new URL(apiBaseUrl) : null;
  } catch {
    url = null;
  }
  const valid = url && (url.protocol === "http:" || url.protocol === "https:");
  const remotePatterns: RemotePattern[] = valid
    ? [{ protocol: url!.protocol.slice(0, -1) as "http" | "https", hostname: url!.hostname, port: url!.port, pathname: "/media/**", search: "" }]
    : [];
  return {
    remotePatterns,
    formats: ["image/avif", "image/webp"] as ("image/avif" | "image/webp")[],
    dangerouslyAllowLocalIP: Boolean(valid && LOCAL_HOSTS.has(url!.hostname)),
  };
}
