import { notFound } from "next/navigation";
import { Container, Heading, Section, Text } from "@/components/ui";
import { LEGAL_PAGES_PUBLISHED, type LegalDoc } from "@/content/legal";

/** Long-form legal text. Hidden in production until approved (Batch 16, B16-2); visible in development for review. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  if (!LEGAL_PAGES_PUBLISHED && process.env.NODE_ENV === "production") notFound();
  return (
    <>
      <Section tone="ivory" className="py-14 lg:py-20">
        <Container>
          <Heading level={1}>{doc.title}</Heading>
          <Text tone="muted" className="mt-4">{`Effective date: ${doc.updated}`}</Text>
        </Container>
      </Section>
      <Container className="py-section">
        <div className="max-w-3xl">
          {!LEGAL_PAGES_PUBLISHED && (
            <p role="note" className="mb-10 rounded-card border-2 border-gold-dark bg-ivory p-5 text-small text-midnight">
              <strong>Draft – needs legal review.</strong> Not approved and not published. Items marked PLACEHOLDER need
              the client&apos;s input.
            </p>
          )}
          <Text size="lg">{doc.intro}</Text>
          {doc.sections.map((s) => (
            <section key={s.heading} className="mt-10">
              <Heading level={2} size="h4">
                {s.heading}
              </Heading>
              {s.paragraphs?.map((p) => (
                <Text key={p} className="mt-4">
                  {p}
                </Text>
              ))}
              {s.list && (
                <ul className="mt-4 list-disc space-y-2 pl-6 text-body text-midnight marker:text-gold-dark">
                  {s.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
