import { Button, Container, Heading, Text } from "@/components/ui";
import { pageReady } from "@/content/navigation";

export function NotFoundContent() {
  return (
    <Container className="py-section">
      <p className="text-label font-semibold uppercase tracking-widest text-gold-dark">Error 404</p>
      <Heading level={1} className="mt-3">
        Page not found
      </Heading>
      <Text size="lg" tone="muted" measure className="mt-4">
        The page you were looking for doesn&apos;t exist or has moved.
      </Text>
      <div className="mt-8 flex flex-wrap gap-4">
        <Button href="/">Go to the homepage</Button>
        {pageReady.services && (
          <Button href="/services" variant="secondary">
            View all services
          </Button>
        )}
        {pageReady.contact && (
          <Button href="/contact" variant="text" arrow>
            Contact us
          </Button>
        )}
      </div>
    </Container>
  );
}
