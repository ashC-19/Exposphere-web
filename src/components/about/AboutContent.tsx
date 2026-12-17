import Image from "next/image";
import { Differentiators } from "@/components/sections/Differentiators";
import { FinalCta } from "@/components/sections/FinalCta";
import type { Readiness } from "@/content/navigation";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { Container, Heading, PlaceholderBadge, Section, Text } from "@/components/ui";
import type { AboutData } from "@/content/about";
import { approachSteps } from "@/content/differentiators";

// Order follows Sections 3 & 4 §3.2. Optional sections (story, mission, values, team) render only with content.
export function AboutContent({ content, ready }: { content: AboutData; ready?: Readiness }) {
  const { hero, introduction: intro } = content;
  return (
    <>
      <Section tone="ivory" className="py-14 lg:py-20">
        <Container>
          <Heading level={1} className="max-w-3xl">
            {hero.heading}
          </Heading>
          <Text size="lg" tone="muted" measure className="mt-4">
            {hero.intro}
          </Text>
        </Container>
      </Section>

      <Section>
        <Container className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Heading level={2}>{intro.heading}</Heading>
            {intro.paragraphs.map((p) => (
              <Text key={p.slice(0, 24)} size="lg" measure className="mt-5">
                {p}
              </Text>
            ))}
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-feature lg:col-span-6">
            {intro.image.placeholder && <PlaceholderBadge label="Sample image" />}
            <Image
              src={intro.image.src}
              alt={intro.image.alt}
              width={1600}
              height={1200}
              preload
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-full w-full object-cover"
            />
          </div>
        </Container>
      </Section>

      {content.story.length > 0 && (
        <Section tone="ivory">
          <Container>
            <Heading level={2}>Our Story</Heading>
            {content.story.map((p) => (
              <Text key={p.slice(0, 24)} size="lg" measure className="mt-5">
                {p}
              </Text>
            ))}
          </Container>
        </Section>
      )}

      {(content.vision || content.mission) && (
        <Section tone="midnight">
          <Container className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            {content.vision && (
              <div>
                <Heading level={2} size="h3">
                  Our Vision
                </Heading>
                <p className="mt-5 max-w-[65ch] font-heading text-h4 font-semibold leading-snug text-ivory">{content.vision}</p>
              </div>
            )}
            {content.mission && (
              <div>
                <Heading level={2} size="h3">
                  Our Mission
                </Heading>
                <p className="mt-5 max-w-[65ch] font-heading text-h4 font-semibold leading-snug text-ivory">{content.mission}</p>
              </div>
            )}
          </Container>
        </Section>
      )}

      {content.values.length > 0 && (
        <Section>
          <Container>
            <Heading level={2}>Our Values</Heading>
            <ul className="mt-10 grid gap-card sm:grid-cols-2 lg:grid-cols-4">
              {content.values.map((v) => (
                <li key={v.title}>
                  <h3 className="font-heading text-h4 font-bold text-midnight">{v.title}</h3>
                  <p className="mt-2 text-body text-slate">{v.description}</p>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <Section tone="ivory" id="approach" className="scroll-mt-24">
        <Container>
          <Heading level={2}>Our Approach</Heading>
          <Text size="lg" tone="muted" measure className="mt-4">
            {content.approachIntro}
          </Text>
          <div className="mt-10">
            <ProcessSteps steps={approachSteps} />
          </div>
        </Container>
      </Section>

      <Differentiators />

      {content.team.length > 0 && (
        <Section>
          <Container>
            <Heading level={2}>Our Team</Heading>
            <ul className="mt-10 grid gap-card sm:grid-cols-2 lg:grid-cols-4">
              {content.team.map((m) => (
                <li key={m.name}>
                  <h3 className="font-heading text-h4 font-bold text-midnight">{m.name}</h3>
                  <p className="mt-1 text-body text-slate">{m.role}</p>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <FinalCta heading={content.closing.heading} text={content.closing.text} ready={ready} />
    </>
  );
}
