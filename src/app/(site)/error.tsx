"use client";

import { Button, Container, Heading, Text } from "@/components/ui";

/**
 * Branded error page inside the site shell (5.4, TC-5.4-06): shown only when a page cannot be built and no earlier
 * copy exists (for example the content API unreachable right after a deployment). No technical details.
 */
export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="py-section">
      <p className="text-label font-semibold uppercase tracking-widest text-gold-dark">Temporary problem</p>
      <Heading level={1} className="mt-3">
        This page could not be loaded
      </Heading>
      <Text size="lg" tone="muted" measure className="mt-4">
        Something went wrong on our side. Please try again in a moment.
      </Text>
      <div className="mt-8 flex flex-wrap gap-4">
        <Button onClick={() => reset()}>Try again</Button>
        <Button href="/" variant="secondary">
          Go to the homepage
        </Button>
      </div>
    </Container>
  );
}
