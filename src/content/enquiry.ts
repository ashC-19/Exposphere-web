import type { EnquiryType, FieldName } from "@/lib/enquiry/types";

// Enquiry form content (2.7). Types, labels and messages: draft wording, owner-approved structure (Q-2.7-1).
// C-2 may add types; edit them here.
export const enquiryTypes: { value: EnquiryType; label: string; messageLabel: string }[] = [
  { value: "event", label: "Event enquiry", messageLabel: "Tell us about your event" },
  { value: "proposal", label: "Proposal request", messageLabel: "Your brief" },
  { value: "existing-project", label: "Existing project / client enquiry", messageLabel: "How can we help?" },
  { value: "partnership", label: "Partnership / collaboration", messageLabel: "How can we help?" },
  { value: "general", label: "General enquiry", messageLabel: "How can we help?" },
];

export const fieldLabels: Record<Exclude<FieldName, "message">, string> = {
  fullName: "Full name",
  email: "Email",
  phone: "Phone",
  organisation: "Organisation",
  service: "Service",
  eventDate: "Event date (approximate)",
  eventLocation: "Event location / city",
  audienceSize: "Expected audience",
  budget: "Budget",
  proposalDeadline: "Proposal needed by",
  projectReference: "Project reference",
  partnershipType: "Partnership type",
};

export const fieldHints: Partial<Record<FieldName, string>> = {
  audienceSize: "For example, about 300 guests",
  budget: "An approximate figure or range, if known",
  partnershipType: "For example, sponsorship, venue or creative collaboration",
};

export const errorMessages = {
  fullName: "Enter your full name",
  email: "Enter a valid email address, like name@company.com",
  phone: "Enter a valid phone number, or leave it blank",
  organisationRequired: "Enter your organisation's name",
  messageShort: "Tell us a little about your enquiry (at least 10 characters)",
  messageLong: "Keep your message under 2,000 characters",
  pastDate: "Choose a date from today onwards",
  tooLong: "Keep this under 150 characters",
} as const;

export const statusMessages = {
  notAvailable: "Online enquiries are not active yet. Please email info@exposphere.in or call +91 75063 83386.",
  success: "Thank you. Your enquiry has been sent.",
  error: "We couldn't send your enquiry. Your details are still here — please try again.",
} as const;
