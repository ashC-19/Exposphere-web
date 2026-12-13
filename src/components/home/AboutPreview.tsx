import Image from "next/image";
import { Button, Container, Heading, PlaceholderBadge, Section, Text } from "@/components/ui";
import { pageReady, type Readiness } from "@/content/navigation";
import { home } from "@/content/home";

// About preview (2.2): editorial split, text left / image right, stacks on mobile. CTA only once /about exists (X-6).
export function AboutPreview({ ready = pageReady }: { ready?: Readiness }) {
  const { about } = home;
  return (
    <Section tone="ivory">
      <Container className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <Heading level={2}>{about.heading}</Heading>
          {about.paragraphs.map((p) => (
            <Text key={p.slice(0, 20)} size="lg" measure className="mt-5">
              {p}
            </Text>
          ))}
          {ready.about && (
            <Button href="/about" variant="secondary" arrow className="mt-8">
              {about.ctaLabel}
            </Button>
          )}
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-feature lg:col-span-6">
          {about.image.placeholder && <PlaceholderBadge label="Sample image" />}
          <Image
            src={about.image.src}
            alt={about.image.alt}
            width={1600}
            height={1200}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-full w-full object-cover"
          />
        </div>
      </Container>
    </Section>
  );
}
