import { ServiceGrid } from "@/components/services/ServiceGrid";
import { Button, Container, Heading, Section, Text } from "@/components/ui";
import { pageReady, type Readiness } from "@/content/navigation";
import { home } from "@/content/home";

// Services preview (2.2): all 8 services (approved change), 4 / 2 / 1 columns (Q-2.2-2), no carousel.
export function ServicesPreview({ ready = pageReady }: { ready?: Readiness }) {
  const { services } = home;
  return (
    <Section>
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Heading level={2}>{services.heading}</Heading>
            <Text size="lg" tone="muted" measure className="mt-4">
              {services.intro}
            </Text>
          </div>
        </div>
        <ServiceGrid ready={ready} headingLevel={3} layout="home" className="mt-10" />
        {ready.services && (
          <div className="mt-10">
            <Button href="/services" variant="secondary" arrow>
              {services.ctaLabel}
            </Button>
          </div>
        )}
      </Container>
    </Section>
  );
}
