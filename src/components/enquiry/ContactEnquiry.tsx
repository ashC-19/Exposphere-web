"use client";

import { useSearchParams } from "next/navigation";
import { notAvailableSubmitter } from "@/lib/enquiry/submitters";
import { EnquiryForm } from "./EnquiryForm";

/** Reads ?service= for preselection. Phase 3 swaps the submitter. */
export function ContactEnquiry() {
  const params = useSearchParams();
  return <EnquiryForm submit={notAvailableSubmitter} initialService={params.get("service")} />;
}

/** Rendered before the URL is read (static prerender): the same form without preselection. */
export function ContactEnquiryFallback() {
  return <EnquiryForm submit={notAvailableSubmitter} />;
}
