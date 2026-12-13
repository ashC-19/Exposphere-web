import { Container, Heading, PlaceholderBadge, Section } from "@/components/ui";
import { publishable } from "@/lib/placeholders";
import { clientLogos, testimonials, trust } from "@/content/trust";
import { LogoGrid } from "./LogoGrid";
import { TestimonialCard } from "./TestimonialCard";

/** Logos + testimonials on white. Placeholder records are dropped in production; nothing left → no section. */
export function TrustSection({ env = process.env.NODE_ENV }: { env?: string }) {
  const logos = publishable(clientLogos, env);
  const quotes = publishable(testimonials, env);
  if (logos.length === 0 && quotes.length === 0) return null;
  const ordered = [...quotes.filter((q) => q.featured), ...quotes.filter((q) => !q.featured)];

  return (
    <Section>
      <Container>
        <Heading level={2} className="max-w-3xl">
          {trust.heading}
        </Heading>
        {logos.length > 0 && (
          <div className="relative mt-10 pt-10">
            {logos.some((l) => l.placeholder) && <PlaceholderBadge />}
            <LogoGrid logos={logos} />
          </div>
        )}
        {ordered.length > 0 && (
          <div className="relative mt-12 pt-10">
            {ordered.some((q) => q.placeholder) && <PlaceholderBadge />}
            <div className="grid gap-card lg:grid-cols-3">
              {ordered.map((t) => (
                <TestimonialCard key={t.person} testimonial={t} />
              ))}
            </div>
          </div>
        )}
      </Container>
    </Section>
  );
}
