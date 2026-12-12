import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiGet } from "@/lib/api";
import { ConfigError } from "@/lib/config";
import { BackendStatus } from "./BackendStatus";

vi.mock("@/lib/api", () => ({ apiGet: vi.fn() }));
const mockedGet = vi.mocked(apiGet);

/** Sub-module 1.6: backend status on the foundation page (TC-1.6-13). */
describe("BackendStatus", () => {
  beforeEach(() => {
    mockedGet.mockReset();
  });

  it("shows a loading state while checking", () => {
    mockedGet.mockReturnValue(new Promise(() => {}));
    render(<BackendStatus />);
    expect(screen.getByText("Checking backend…")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Checking backend" })).toBeInTheDocument();
  });

  it("calls the health endpoint", () => {
    mockedGet.mockReturnValue(new Promise(() => {}));
    render(<BackendStatus />);
    expect(mockedGet).toHaveBeenCalledWith("/health");
  });

  it("reports backend and database up", async () => {
    mockedGet.mockResolvedValue({ ok: true, status: 200, data: [{ status: "UP", database: "UP" }] });
    render(<BackendStatus />);
    expect(await screen.findByText("Backend connected · database UP")).toBeInTheDocument();
  });

  it("reports the database being unavailable (503)", async () => {
    mockedGet.mockResolvedValue({ ok: false, error: { kind: "http", status: 503, message: "x" } });
    render(<BackendStatus />);
    expect(await screen.findByText("Backend connected · database unavailable")).toBeInTheDocument();
  });

  it.each([
    { kind: "network" as const, message: "x" },
    { kind: "http" as const, status: 500, message: "x" },
    { kind: "invalid-response" as const, message: "x" },
  ])("reports the backend as unavailable for $kind errors", async (error) => {
    mockedGet.mockResolvedValue({ ok: false, error });
    render(<BackendStatus />);
    expect(await screen.findByText("Backend unavailable")).toBeInTheDocument();
  });

  it("reports unavailable (and logs for developers) when the API URL is not configured", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    mockedGet.mockRejectedValue(new ConfigError("NEXT_PUBLIC_API_BASE_URL is not set or invalid"));
    render(<BackendStatus />);
    expect(await screen.findByText("Backend unavailable")).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(expect.stringContaining("NEXT_PUBLIC_API_BASE_URL"));
    consoleError.mockRestore();
  });

  it("announces changes politely to screen readers", async () => {
    mockedGet.mockResolvedValue({ ok: true, status: 200, data: [{ status: "UP", database: "UP" }] });
    const { container } = render(<BackendStatus />);
    await screen.findByText("Backend connected · database UP");
    expect(container.querySelector("[aria-live='polite']")).toHaveTextContent("Backend connected · database UP");
  });
});
