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
