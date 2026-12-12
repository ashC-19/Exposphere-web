import { afterEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "./api";

/** Sub-module 1.6: request helper (TC-1.6-08 to 12). */
const base = "http://api.test";

function respond(body: unknown, status = 200, contentType = "application/json") {
  return vi.fn().mockResolvedValue(
    new Response(typeof body === "string" ? body : JSON.stringify(body), {
      status,
      headers: { "Content-Type": contentType },
    }),
  );
}

const envelope = (respBody: unknown[], status = "200") => ({ status, respBody, errors: [], message: "ok" });

afterEach(() => vi.useRealTimers());

describe("apiGet", () => {
  it("calls /api/v1 on the base URL and asks for JSON", async () => {
    const fetchImpl = respond(envelope([{ status: "UP" }]));
    await apiGet("/health", { baseUrl: base, fetchImpl });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("http://api.test/api/v1/health");
    expect(new Headers(init.headers).get("Accept")).toBe("application/json");
  });

  it("unwraps the envelope on success", async () => {
    const result = await apiGet("/health", { baseUrl: base, fetchImpl: respond(envelope([{ status: "UP", database: "UP" }])) });
    expect(result).toEqual({ ok: true, status: 200, data: [{ status: "UP", database: "UP" }] });
  });

  it("reports the backend being unreachable as a network error", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    const result = await apiGet("/health", { baseUrl: base, fetchImpl });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.kind).toBe("network");
      expect(result.error.message).toMatch(/couldn.t reach/i);
      expect(result.error.message).not.toContain("Failed to fetch");
    }
  });

  it("gives up after the timeout and aborts the request", async () => {
    vi.useFakeTimers();
    let signal: AbortSignal | undefined;
    const fetchImpl = vi.fn((_url: RequestInfo | URL, init?: RequestInit) => {
      signal = init?.signal ?? undefined;
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      });
    });
    const pending = apiGet("/health", { baseUrl: base, fetchImpl, timeoutMs: 8000 });
    await vi.advanceTimersByTimeAsync(8000);
    const result = await pending;
    expect(signal?.aborted).toBe(true);
    expect(result.ok === false && result.error.kind).toBe("network");
  });

  it("uses an 8 second timeout by default", async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_r, reject) => init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")))),
    );
    let settled = false;
    const pending = apiGet("/health", { baseUrl: base, fetchImpl }).then((r) => {
      settled = true;
      return r;
    });
    await vi.advanceTimersByTimeAsync(7999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect((await pending).ok).toBe(false);
  });

  it.each([500, 503, 404])("reports HTTP %i without backend text", async (status) => {
    const body = { status: String(status), respBody: [], errors: [{ message: "java.lang.NullPointerException at Foo" }], message: "Internal detail" };
    const result = await apiGet("/health", { baseUrl: base, fetchImpl: respond(body, status) });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatchObject({ kind: "http", status });
      expect(result.error.message).not.toMatch(/java|Internal detail|NullPointer/);
    }
  });

  it.each([
    ["HTML instead of JSON", "<html>Bad gateway</html>", "text/html"],
    ["JSON without the envelope", JSON.stringify({ hello: "world" }), "application/json"],
    ["broken JSON", "{not json", "application/json"],
  ])("reports %s as an invalid response", async (_label, body, type) => {
    const result = await apiGet("/health", { baseUrl: base, fetchImpl: respond(body, 200, type) });
    expect(result.ok === false && result.error.kind).toBe("invalid-response");
  });

  it("requires paths to start with a slash", async () => {
    await expect(apiGet("health", { baseUrl: base, fetchImpl: respond(envelope([])) })).rejects.toThrow("must start with /");
  });
});
