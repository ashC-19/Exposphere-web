import { pageReady, type Readiness } from "@/content/navigation";
import { Button, Container, Text } from "@/components/ui";

// Closing link (2.7). "View Our Work" stays hidden until Phase 5 (C-4); Services shows once its page exists (X-6).
export function ContactClosing({ ready = pageReady }: { ready?: Readiness }) {
  if (!ready.services) return null;
  return (
    <Container className="pb-section">
      <div className="flex flex-col items-start gap-3 border-t border-midnight/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
        <Text tone="muted">Want to see what we do first?</Text>
        <Button href="/services" variant="secondary" arrow>
          Explore Our Services
        </Button>
      </div>
    </Container>
  );
}
