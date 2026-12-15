"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { isEnquiriesEnabled } from "@/lib/config";
import { saveResult } from "@/lib/enquiry/draft";
import { apiSubmitter, notAvailableSubmitter } from "@/lib/enquiry/submitters";
import { EnquiryForm } from "./EnquiryForm";

/**
 * Online enquiries on (NEXT_PUBLIC_ENQUIRIES_ENABLED=true, 3.5): the API submitter, consent, a session draft and the
 * confirmation page. Off: the Phase 2 "not active yet" notice and no network request.
 */
function useEnquiryProps() {
  const router = useRouter();
  if (!isEnquiriesEnabled()) return { submit: notAvailableSubmitter };
  return {
    submit: apiSubmitter,
    requireConsent: true,
    saveDraft: true,
    onSuccess: (result: { reference: string; duplicate: boolean }) => {
      saveResult(result); // the reference goes to the next page through sessionStorage, never the URL (Q-3.5-2)
      router.push("/contact/thank-you");
    },
  };
}

/** Reads ?service= for preselection. */
export function ContactEnquiry() {
  const params = useSearchParams();
  return <EnquiryForm {...useEnquiryProps()} initialService={params.get("service")} />;
}

/** Rendered before the URL is read (static prerender): the same form without preselection. */
export function ContactEnquiryFallback() {
  return <EnquiryForm {...useEnquiryProps()} />;
}
