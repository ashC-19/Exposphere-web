import { describe, expect, it, vi } from "vitest";
import { apiPost } from "./api";

/** Sub-module 3.5: POST helper. */
const base = "http://api.test";
const json = (body: unknown, status: number, headers: Record<string, string> = {}) =>
  vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } }));

describe("apiPost", () => {
  it("sends JSON to /api/v1 without cookies", async () => {
    const fetchImpl = json({ status: "201", respBody: [{ reference: "EXP-2612-AAAAAA" }], errors: [], message: "ok" }, 201);
    const result = await apiPost("/enquiries", { a: 1 }, { baseUrl: base, fetchImpl });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("http://api.test/api/v1/enquiries");
    expect(init.method).toBe("POST");
    expect(init.body).toBe('{"a":1}');
    expect(init.credentials).toBe("omit");
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
    expect(result).toEqual({ ok: true, status: 201, data: [{ reference: "EXP-2612-AAAAAA" }] });
  });

  it("returns the server's error items and Retry-After", async () => {
    const fetchImpl = json(
      { status: "429", respBody: [], errors: [{ code: "REQ_429", message: "Too many" }], message: "Too many requests" },
      429,
      { "Retry-After": "540" },
    );
    const result = await apiPost("/enquiries", {}, { baseUrl: base, fetchImpl });
    expect(result).toMatchObject({
      ok: false,
      error: { kind: "http", status: 429, retryAfterSeconds: 540, errors: [{ code: "REQ_429", message: "Too many" }] },
    });
  });

  it("copes with an error response that is not JSON", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("<html>Bad gateway</html>", { status: 502 }));
    const result = await apiPost("/enquiries", {}, { baseUrl: base, fetchImpl });
    expect(result).toMatchObject({ ok: false, error: { kind: "http", status: 502, errors: [] } });
  });

  it("reports an unreachable backend as a network error", async () => {
    const result = await apiPost("/enquiries", {}, { baseUrl: base, fetchImpl: vi.fn().mockRejectedValue(new TypeError("Failed")) });
    expect(result).toMatchObject({ ok: false, error: { kind: "network" } });
  });

  it("gives up after the timeout", async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")))),
    );
    const pending = apiPost("/enquiries", {}, { baseUrl: base, fetchImpl: fetchImpl as unknown as typeof fetch, timeoutMs: 100 });
    await vi.advanceTimersByTimeAsync(100);
    await expect(pending).resolves.toMatchObject({ ok: false, error: { kind: "network" } });
    vi.useRealTimers();
  });
});
