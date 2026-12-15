"use client";

import { useSyncExternalStore } from "react";
import { thankYou } from "@/content/enquiry";
import { site } from "@/content/site";
import { loadResultRaw, parseResult } from "@/lib/enquiry/draft";

const noSubscription = () => () => {};

/** Confirmation text (3.5). The reference comes from this tab's sessionStorage; without one, a general thank-you. */
export function ThankYouMessage() {
  // Server render and first paint: no reference (general text); in the browser the stored reference.
  const raw = useSyncExternalStore(noSubscription, loadResultRaw, () => null);
  const result = parseResult(raw);
  return (
    <div className="flex flex-col gap-4 text-body-lg">
      {result ? (
        <>
          <p>
            {result.duplicate ? thankYou.duplicate : thankYou.received} <strong className="font-semibold">{result.reference}</strong>.
          </p>
          {!result.duplicate && <p>{thankYou.email}</p>}
        </>
      ) : (
        <p>{thankYou.general}</p>
      )}
      <p>{thankYou.next}</p>
      <p>
        If you need to reach us in the meantime, email{" "}
        <a href={`mailto:${site.contact.email}`} className="font-semibold underline underline-offset-4">
          {site.contact.email}
        </a>{" "}
        or call{" "}
        <a href={site.contact.phoneHref} className="font-semibold underline underline-offset-4">
          {site.contact.phoneDisplay}
        </a>
        .
      </p>
    </div>
  );
}
