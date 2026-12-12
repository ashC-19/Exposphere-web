import { Container, Heading, Section } from "@/components/ui";

// Temporary homepage hero so the header can be tested (2.1). Replaced by the real hero in 2.2.
// Headline: approved direction (Sections 1 & 2, §2.3).
export default function Home() {
  return (
    <Section tone="midnight" className="flex min-h-[70vh] items-center">
      <Container>
        <Heading level={1} size="hero" className="max-w-4xl">
          Your Vision. Our Expertise. Experiences That Matter.
        </Heading>
      </Container>
    </Section>
  );
}
