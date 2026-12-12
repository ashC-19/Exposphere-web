import type { Metadata } from "next";
import Image from "next/image";
import { ServiceGrid } from "@/components/services/ServiceGrid";
import { Button, Container, Heading, PlaceholderBadge, Section, Text } from "@/components/ui";
import { servicesPage as copy } from "@/content/services-page";

export const metadata: Metadata = {
  title: "Services",
  description:
    "ExpoSphere services: exhibitions and trade shows, corporate events, luxury weddings, concerts and entertainment, brand activations, festivals, fashion shows and sports events.",
};

export default function ServicesPage() {
  return (
    <>
      <Section tone="ivory" className="py-14 lg:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Heading level={1}>{copy.title}</Heading>
            <Text size="lg" tone="muted" measure className="mt-4">
              {copy.intro}
            </Text>
          </div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-feature">
            {copy.heroImage.placeholder && <PlaceholderBadge label="Sample image" />}
            <Image
              src={copy.heroImage.src}
              alt={copy.heroImage.alt}
              width={1600}
              height={900}
              preload
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-full w-full object-cover"
            />
          </div>
        </Container>
      </Section>
      <Container className="py-section">
        <h2 className="sr-only">Our services</h2>
        <ServiceGrid headingLevel={3} />
      </Container>
      <Section tone="midnight">
        <Container className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Heading level={2} size="h3">
              {copy.ctaHeading}
            </Heading>
            <Text tone="muted" className="mt-2">
              {copy.ctaText}
            </Text>
          </div>
          <Button href="/contact" arrow>
            Discuss Your Event
          </Button>
        </Container>
      </Section>
    </>
  );
}
