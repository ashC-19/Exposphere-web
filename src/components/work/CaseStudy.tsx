import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Breadcrumbs, Button, Container, Heading, HeroMedia, Section, Text } from "@/components/ui";
import { serviceHref } from "@/content/navigation";
import { ourWork } from "@/content/our-work";
import { services } from "@/content/services";
import { mediaUrl, projectHref, snapshot, type ProjectDetail } from "@/lib/work";
import { ProjectGallery } from "./ProjectGallery";
import { ProjectGrid } from "./ProjectGrid";
import { RichText } from "./RichText";

const copy = ourWork.caseStudy;

/** The enquiry keeps the project context (5.6, Q-5.6-1): service preselected, project slug carried. */
export const enquiryHref = (p: Pick<ProjectDetail, "category" | "slug">) => `/contact?service=${p.category}&project=${p.slug}`;

/**
 * One reusable case-study template with optional sections (spec 3.6): hero with navy overlay, snapshot, overview,
 * challenge, approach, execution, gallery, outcome, related services and projects, previous / next, enquiry CTA.
 * `preview`: a signed draft, whose images load directly (never through the image optimiser's cache).
 */
export function CaseStudy({ project, preview = false }: { project: ProjectDetail; preview?: boolean }) {
  const facts = snapshot(project);
  const contact = enquiryHref(project);
  // The category's service first, then the other listed services (5.6: every case study links back to its services).
  const related = [
    ...services.filter((s) => s.slug === project.category),
    ...services.filter((s) => s.slug !== project.category && project.services.includes(s.slug)),
  ];
  const sections = [
    { key: "overview", heading: copy.overview, text: project.overview },
    { key: "challenge", heading: copy.challenge, text: project.challenge },
    { key: "approach", heading: copy.approach, text: project.approach },
    { key: "execution", heading: copy.execution, text: project.execution },
  ].filter((s) => s.text && s.text.trim());

  return (
    <>
      <section data-surface="dark" className="relative isolate overflow-hidden bg-midnight text-white">
        {project.cover && (
          <HeroMedia image={{ src: mediaUrl(project.cover.url), alt: project.cover.alt, placeholder: project.placeholder }} unoptimized={preview} />
        )}
        <Container className="py-16 lg:py-24">
          <Breadcrumbs tone="dark" items={[{ label: "Home", href: "/" }, { label: "Our Work", href: "/our-work" }, { label: project.title }]} />
          <Heading level={1} className="mt-6 max-w-3xl">
            {project.title}
          </Heading>
          <Text size="lg" measure className="mt-4 text-ivory">
            {project.shortDescription}
          </Text>
        </Container>
      </section>

      <section aria-label="Project snapshot" className="border-b border-midnight/10 bg-white">
        <Container>
          <dl className="grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col gap-1">
                <dt className="text-label font-semibold uppercase tracking-wide text-slate-on-light">{f.label}</dt>
                <dd className="font-heading text-h4 font-bold text-midnight">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {sections.length > 0 && (
        <Section>
          <Container className="flex flex-col gap-14">
            {sections.map((s) => (
              <div key={s.key} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
                <Heading level={2} size="h3">
                  {s.heading}
                </Heading>
                <RichText text={s.text} label={s.heading} />
              </div>
            ))}
          </Container>
        </Section>
      )}

      <ProjectGallery images={project.images ?? []} heading={copy.gallery} unoptimized={preview} />

      {project.outcome && project.outcome.trim() && (
        <Section>
          <Container className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
            <Heading level={2} size="h3">
              {copy.outcome}
            </Heading>
            <RichText text={project.outcome} label={copy.outcome} />
          </Container>
        </Section>
      )}

      {(related.length > 0 || project.related.length > 0) && (
        <Section tone={project.images?.length ? "white" : "ivory"}>
          <Container className="flex flex-col gap-12">
            {related.length > 0 && (
              <div>
                <Heading level={2} size="h4" id="project-services">
                  {copy.services}
                </Heading>
                <ul aria-labelledby="project-services" className="mt-4 flex flex-wrap gap-3">
                  {related.map((s) => (
                    <li key={s.slug}>
                      <Link
                        href={serviceHref(s.slug)}
                        className="inline-flex min-h-11 items-center rounded-pill border border-midnight/20 px-4 font-semibold text-midnight hover:border-midnight"
                      >
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {project.related.length > 0 && (
              <div>
                <Heading level={2} size="h3">
                  {copy.related}
                </Heading>
                <div className="mt-8">
                  <ProjectGrid projects={project.related} label={copy.related} headingLevel={3} />
                </div>
              </div>
            )}
          </Container>
        </Section>
      )}

      <Section tone="ivory" className="py-12!">
        <Container className="flex flex-col gap-8">
          {(project.previous || project.next) && (
            <nav aria-label="More projects" className="grid gap-4 sm:grid-cols-2">
              {project.previous ? (
                <PagerLink direction="previous" slug={project.previous.slug} title={project.previous.title} />
              ) : (
                <span />
              )}
              {project.next && <PagerLink direction="next" slug={project.next.slug} title={project.next.title} />}
            </nav>
          )}
          <Link href="/our-work" className="inline-flex min-h-11 items-center gap-2 self-start font-semibold text-gold-dark underline underline-offset-4">
            <ArrowLeft aria-hidden="true" size={18} strokeWidth={1.75} /> Back to Our Work
          </Link>
        </Container>
      </Section>

      <Section tone="midnight">
        <Container className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Heading level={2} size="h3">
              {copy.closingHeading}
            </Heading>
            <Text tone="muted" className="mt-2">
              {copy.closingText}
            </Text>
          </div>
          <Button href={contact} arrow>
            Discuss Your Event
          </Button>
        </Container>
      </Section>
    </>
  );
}

function PagerLink({ direction, slug, title }: { direction: "previous" | "next"; slug: string; title: string }) {
  const next = direction === "next";
  const label = next ? "Next project" : "Previous project";
  return (
    <Link
      href={projectHref(slug)}
      className={`group flex min-h-11 flex-col gap-1 rounded-card border border-midnight/10 bg-white p-5 hover:border-midnight/40 ${next ? "sm:items-end sm:text-right" : ""}`}
    >
      <span className="inline-flex items-center gap-1.5 text-small font-semibold text-gold-dark">
        {!next && <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.75} />}
        {label}
        {next && <ArrowRight aria-hidden="true" size={16} strokeWidth={1.75} />}
      </span>
      <span className="font-heading text-h4 font-bold text-midnight">{title}</span>
    </Link>
  );
}
