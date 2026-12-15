import type { Metadata } from "next";
import { ThankYouMessage } from "@/components/enquiry/ThankYou";
import { Button, Container, Heading, Section } from "@/components/ui";
import { thankYou } from "@/content/enquiry";

// Confirmation page after an enquiry (3.5). Never indexed; the reference is read from sessionStorage (Q-3.5-2).
export const metadata: Metadata = {
  title: "Thank You",
  description: "Confirmation of your enquiry to ExpoSphere Events Private Limited.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Section tone="ivory" className="py-section">
      <Container>
        <div className="max-w-2xl">
          <Heading level={1}>{thankYou.title}</Heading>
          <div className="mt-6">
            <ThankYouMessage />
          </div>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button href="/">Back to Home</Button>
            <Button href="/services" variant="secondary">
              Explore Our Services
            </Button>
          </div>
        </div>
      </Container>
    </Section>
  );
}
