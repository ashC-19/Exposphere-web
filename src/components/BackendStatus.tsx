"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";
import { ConfigError } from "@/lib/config";
import { Spinner } from "@/components/ui";

/**
 * Temporary integration check for the Phase 1 foundation page: calls the backend health endpoint from the
 * browser (so CORS is exercised) and shows the result. Removed when the Phase 2 homepage replaces the page.
 */

type HealthStatus = { status: string; database: string };
type State = "checking" | "up" | "database-down" | "unavailable";

const labels: Record<Exclude<State, "checking">, string> = {
  up: "Backend connected · database UP",
  "database-down": "Backend connected · database unavailable",
  unavailable: "Backend unavailable",
};

export function BackendStatus() {
  const [state, setState] = useState<State>("checking");

  useEffect(() => {
    let active = true;
    apiGet<HealthStatus>("/health")
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setState(result.data[0]?.database === "UP" ? "up" : "database-down");
        } else {
          setState(result.error.kind === "http" && result.error.status === 503 ? "database-down" : "unavailable");
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ConfigError) {
          console.error(error.message); // developer misconfiguration; visitors only see "Backend unavailable"
        }
        setState("unavailable");
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div aria-live="polite" className="flex items-center gap-2 text-small">
      {state === "checking" ? (
        <>
          <Spinner label="Checking backend" />
          <span>Checking backend…</span>
        </>
      ) : (
        <span
          className={
            state === "up" ? "text-midnight" : "text-error"
          }
        >
          <span aria-hidden="true" className={state === "up" ? "text-gold-dark" : undefined}>
            ●{" "}
          </span>
          {labels[state]}
        </span>
      )}
    </div>
  );
}
