import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck } from "lucide-react";
import { Breadcrumbs, Button, Card, Container, Heading, HeroMedia, Section, Text } from "@/components/ui";
import { serviceHref } from "@/content/navigation";
import { detailServices, getService, hasDetailPage, relatedServices } from "@/content/services";
import { ProjectGrid } from "@/components/work/ProjectGrid";
import { siteReadiness } from "@/lib/readiness";
import { loadServiceProjects } from "@/lib/work";

type Props = { params: Promise<{ slug: string }> };

// Only the services that meet the minimum content rule are generated; any other slug is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return detailServices().map((s) => ({ slug: s.slug }));
}

async function load(params: Props["params"]) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service || !hasDetailPage(service)) notFound();
  return service;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await load(params);
  return { title: service.name, description: service.overview };
}

export default async function ServicePage({ params }: Props) {
  const service = await load(params);
  const related = relatedServices(service);
  // Relevant projects (5.6): only while Our Work is live, so the cards never lead to a 404.
  const projects = (await siteReadiness()).ourWork ? await loadServiceProjects(service.slug) : [];
  const contactHref = `/contact?service=${service.slug}`;

  return (
    <>
      {/* Hero: placeholder image under the shared navy overlay (Q-2.6-5: card image reused at banner crop). */}
      <section data-surface="dark" className="relative isolate overflow-hidden bg-midnight text-white">
        <HeroMedia image={service.image} />
        <Container className="py-16 lg:py-24">
          <Breadcrumbs tone="dark" items={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: service.name }]} />
          <Heading level={1} className="mt-6 max-w-3xl">
            {service.name}
          </Heading>
          <Text size="lg" measure className="mt-4 text-ivory">
            {service.tagline}
          </Text>
        </Container>
      </section>

      <Section>
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
          <div>
            <Heading level={2} size="h3">
              Overview
            </Heading>
            <Text size="lg" measure className="mt-4">
              {service.overview}
            </Text>
            <Button href={contactHref} arrow className="mt-8">
              Discuss This Service
            </Button>
          </div>
          {service.includes && service.includes.length > 0 && (
            <div className="rounded-card bg-ivory p-6 lg:p-8">
              <Heading level={2} size="h4" id="includes">
                What this can include
              </Heading>
              <ul aria-labelledby="includes" className="mt-5 space-y-3">
                {service.includes.map((item) => (
                  <li key={item} className="flex gap-3 text-body">
                    <CircleCheck aria-hidden="true" size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-gold-dark" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </Section>

      {projects.length > 0 && (
        <Section aria-labelledby="relevant-projects">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Heading level={2} size="h3" id="relevant-projects">
                Relevant projects
              </Heading>
              <Link href="/our-work" className="inline-flex min-h-6 items-center text-small font-semibold text-gold-dark underline underline-offset-4">
                All projects
              </Link>
            </div>
            <div className="mt-8">
              <ProjectGrid projects={projects} label="Relevant projects" headingLevel={3} />
            </div>
          </Container>
        </Section>
      )}

      {related.length > 0 && (
        <Section tone="ivory" aria-labelledby="related">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Heading level={2} size="h3" id="related">
                Related services
              </Heading>
              <Link href="/services" className="inline-flex min-h-6 items-center text-small font-semibold text-gold-dark underline underline-offset-4">
                All services
              </Link>
            </div>
            <ul className="mt-8 grid gap-card sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <Card title={r.name} description={r.tagline} image={r.image} href={serviceHref(r.slug)} linkLabel="Explore Service" />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <Section tone="midnight">
        <Container className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Heading level={2} size="h3">
              Planning something like this?
            </Heading>
            <Text tone="muted" className="mt-2">
              Tell us about your {service.name.toLowerCase()} plans.
            </Text>
          </div>
          <Button href={contactHref} arrow>
            Discuss This Service
          </Button>
        </Container>
      </Section>
    </>
  );
}
