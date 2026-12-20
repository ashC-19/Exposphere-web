import { isEnquiriesEnabled } from "@/lib/config";
import privacyJson from "./legal/privacy.json";
import termsJson from "./legal/terms.json";

// Privacy Policy and Terms of Use (Batch 16): DRAFTS for client and legal review, not approved.
// The JSON files are the single source; Docs/Legal/*.md is generated from them for reviewers.
// Unknown facts are "[PLACEHOLDER: …]". The pages stay hidden (404 in production) until approved.
export type LegalSection = { heading: string; paragraphs?: string[]; list?: string[] };
export type LegalDoc = { title: string; placeholder: boolean; updated: string; intro: string; sections: LegalSection[] };

export const privacy: LegalDoc = privacyJson;
export const terms: LegalDoc = termsJson;

/** Flip when the client and legal adviser approve the texts; then also add footer links (Phase 3 consent). */
export const LEGAL_PAGES_PUBLISHED = false;

/**
 * The legal pages are published when approved, and always together with online enquiries (Q-3.5-1): the consent box
 * links to the Privacy Policy, so it must be reachable whenever the form can send.
 */
export function legalPagesPublished(enquiriesOn: boolean = isEnquiriesEnabled()): boolean {
  return LEGAL_PAGES_PUBLISHED || enquiriesOn;
}

/**
 * Demo deployment (owner, 2026-12-20): a private demo may collect test enquiries under the draft policy, but only
 * when DEMO_ALLOW_DRAFT_POLICY is exactly "true" AND the whole site is behind its password (SITE_PASSWORD). A public
 * site never qualifies. Server-only settings: never NEXT_PUBLIC_.
 */
export function draftPolicyDemoAllowed(
  demoSwitch: string | undefined = process.env.DEMO_ALLOW_DRAFT_POLICY,
  sitePassword: string | undefined = process.env.SITE_PASSWORD,
): boolean {
  return demoSwitch === "true" && Boolean(sitePassword);
}

/** Stops a production build that would collect enquiries under a draft Privacy Policy (Q-3.5-1). */
export function assertEnquiryLaunchReady(
  enquiriesOn: boolean = isEnquiriesEnabled(),
  production: boolean = process.env.NODE_ENV === "production",
  policyIsDraft: boolean = privacy.placeholder,
  demoAllowed: boolean = draftPolicyDemoAllowed(),
) {
  if (enquiriesOn && production && policyIsDraft && !demoAllowed) {
    throw new Error(
      "NEXT_PUBLIC_ENQUIRIES_ENABLED=true but the Privacy Policy is still a draft (src/content/legal/privacy.json, " +
        "placeholder: true). Publish the approved policy before switching online enquiries on (Phase 3, Q-3.5-1). " +
        "Only a private demo behind SITE_PASSWORD may set DEMO_ALLOW_DRAFT_POLICY=true instead.",
    );
  }
}
