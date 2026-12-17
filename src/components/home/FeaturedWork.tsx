import { Button, Card, Container, Heading, Section, Text } from "@/components/ui";
import { home } from "@/content/home";
import { categoryName, featuredWork, mediaUrl, projectHref, type ProjectCard } from "@/lib/work";

const copy = home.featuredWork;

/**
 * Homepage Featured Work (spec 2.6, 5.6): one featured project (16:9) and up to four supporting projects (4:3) on Warm
 * Ivory, View All Projects. Omitted while Our Work is not live or no project is featured. No carousel.
 */
export function FeaturedWork({ projects }: { projects: ProjectCard[] }) {
  const picked = featuredWork(projects);
  if (!picked) return null;
  const card = (p: ProjectCard, lead: boolean) => (
    <Card
      title={p.title}
      eyebrow={categoryName(p.category)}
      description={p.shortDescription}
      image={{ src: mediaUrl(p.cover!.url), alt: p.cover!.alt, placeholder: p.placeholder }}
      href={projectHref(p.slug)}
      linkLabel="View Project"
      aspect={lead ? "16/9" : "4/3"}
      sizes={lead ? "(min-width: 1280px) 1200px, 100vw" : undefined}
    />
  );
  return (
    <Section tone="ivory" aria-labelledby="featured-work">
      <Container className="flex flex-col gap-10">
        <div>
          <Heading level={2} id="featured-work">
            {copy.heading}
          </Heading>
          <Text size="lg" tone="muted" measure className="mt-4">
            {copy.intro}
          </Text>
        </div>
        {card(picked.lead, true)}
        {picked.supporting.length > 0 && (
          <ul aria-label="More featured projects" className="grid gap-card sm:grid-cols-2 lg:grid-cols-4">
            {picked.supporting.map((p) => (
              <li key={p.slug}>{card(p, false)}</li>
            ))}
          </ul>
        )}
        <div>
          <Button href="/our-work" variant="secondary" arrow>
            {copy.ctaLabel}
          </Button>
        </div>
      </Container>
    </Section>
  );
}
