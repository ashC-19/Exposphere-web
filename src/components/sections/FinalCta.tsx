import { Button, Container, Heading, Section, Text } from "@/components/ui";
import { pageReady, type Readiness } from "@/content/navigation";

/** Closing call to action on Midnight Navy. "Explore Our Work" once Our Work is live (5.6, C-4); Services before (Q-2.3-6). */
export function FinalCta({
  heading,
  text,
  ready = pageReady,
  secondary,
}: {
  heading: string;
  text: string;
  ready?: Readiness;
  /** Replaces the readiness-based secondary button (Gallery: Explore Our Work, 5.5; Our Work: Explore Our Services). */
  secondary?: { href: string; label: string };
}) {
  return (
    <Section tone="midnight">
      <Container className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Heading level={2}>{heading}</Heading>
          <Text size="lg" tone="muted" measure className="mt-3">
            {text}
          </Text>
        </div>
        <div className="flex shrink-0 flex-col gap-4 sm:flex-row">
          <Button href="/contact" arrow>
            Discuss Your Event
          </Button>
          {secondary ? (
            <Button href={secondary.href} variant="secondary" tone="dark">
              {secondary.label}
            </Button>
          ) : ready.ourWork ? (
            <Button href="/our-work" variant="secondary" tone="dark">
              Explore Our Work
            </Button>
          ) : (
            ready.services && (
              <Button href="/services" variant="secondary" tone="dark">
                Explore Our Services
              </Button>
            )
          )}
        </div>
      </Container>
    </Section>
  );
}
