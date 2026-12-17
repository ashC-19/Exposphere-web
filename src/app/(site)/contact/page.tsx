import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactClosing } from "@/components/contact/ContactClosing";
import { ContactDetails } from "@/components/contact/ContactDetails";
import { ContactEnquiry, ContactEnquiryFallback } from "@/components/enquiry/ContactEnquiry";
import { Container, Heading, Section, Text } from "@/components/ui";
import { assertEnquiryLaunchReady } from "@/content/legal";
import { siteReadiness } from "@/lib/readiness";
import { loadProjects, ourWorkLive, whenAvailable } from "@/lib/work";

export const metadata: Metadata = {
  title: "Discuss Your Event",
  description:
    "Contact ExpoSphere Events Private Limited in Mumbai to discuss an event, request a proposal or enquire about a partnership.",
};

// Hero and intro: draft copy (content register, 2.7 results).
export default async function ContactPage() {
  assertEnquiryLaunchReady(); // a production build never collects enquiries under a draft Privacy Policy
  const [ready, all] = await Promise.all([siteReadiness(), whenAvailable(loadProjects())]);
  // ?project= (5.6) is matched against the case studies the site shows; none while Our Work is not live.
  const projects = ourWorkLive(all) ? all.map((p) => ({ slug: p.slug, title: p.title })) : [];
  return (
    <>
      <Section tone="ivory" className="py-14 lg:py-20">
        <Container>
          <Heading level={1}>Discuss Your Event</Heading>
          <Text size="lg" tone="muted" measure className="mt-4">
            Tell us about your event, brief or idea. Use the form below or contact us directly.
          </Text>
        </Container>
      </Section>
      <Container className="py-section">
        {/* Form first in the source (mobile order and focus order); details move left on desktop (Q-2.7-6).
            Explicit grid columns, not `order`: a slow device can paint before the details arrive, and the form
            must already sit in its own column then (2.8: `order` caused a 0.21 layout shift at 8× CPU). */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
          <div className="lg:col-start-2 lg:row-start-1">
            <Suspense fallback={<ContactEnquiryFallback />}>
              <ContactEnquiry projects={projects} />
            </Suspense>
          </div>
          <div className="lg:col-start-1 lg:row-start-1">
            <ContactDetails />
          </div>
        </div>
      </Container>
      <ContactClosing ready={ready} />
    </>
  );
}
