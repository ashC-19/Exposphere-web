import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Heading, Section, Text } from "@/components/ui";
import { FinalCta } from "@/components/sections/FinalCta";
import { ProjectGrid } from "@/components/work/ProjectGrid";
import { ourWork } from "@/content/our-work";
import { cx } from "@/components/ui/cx";
import { filterCategories, loadProjects, ourWorkLive, paginate, selectCategory } from "@/lib/work";

type Props = { searchParams: Promise<{ category?: string | string[]; page?: string | string[] }> };

export const metadata: Metadata = { title: "Our Work", description: ourWork.metaDescription, alternates: { canonical: "/our-work" } };

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

function href(category: string | null, page = 1) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/our-work?${query}` : "/our-work";
}

/** Our Work (5.4): published projects in the manual order; filters and pages are links (they work without JavaScript). */
export default async function OurWorkPage({ searchParams }: Props) {
  const search = await searchParams;
  const all = await loadProjects();
  if (!ourWorkLive(all)) notFound(); // Q-5.0-3: no thin destination before 3 published projects
  const filters = filterCategories(all);
  const { category, projects } = filters.length > 0 ? selectCategory(all, one(search.category)) : { category: null, projects: all };
  const { items, page, pages } = paginate(projects, one(search.page));

  return (
    <>
      <section data-surface="dark" className="bg-midnight text-white">
        <Container className="py-16 lg:py-24">
          <Heading level={1} className="max-w-3xl">
            {ourWork.heading}
          </Heading>
          <Text size="lg" measure className="mt-4 text-ivory">
            {ourWork.intro}
          </Text>
        </Container>
      </section>

      <Section>
        <Container className="flex flex-col gap-10">
          {filters.length > 0 && (
            <nav aria-label="Filter projects by category">
              <ul className="flex flex-wrap gap-3">
                {[{ slug: null, label: "All projects" }, ...filters.map((f) => ({ slug: f.slug, label: `${f.name} (${f.count})` }))].map((f) => {
                  const current = f.slug === category;
                  return (
                    <li key={f.slug ?? "all"}>
                      <Link
                        href={href(f.slug)}
                        aria-current={current ? "page" : undefined}
                        className={cx(
                          "inline-flex min-h-11 items-center rounded-pill border px-4 text-small font-semibold",
                          current ? "border-midnight bg-midnight text-white" : "border-midnight/20 text-midnight hover:border-midnight",
                        )}
                      >
                        {f.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

          <ProjectGrid projects={items} />

          {pages > 1 && (
            <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-4 border-t border-midnight/10 pt-6">
              {page > 1 ? (
                <Link href={href(category, page - 1)} className="inline-flex min-h-11 items-center font-semibold text-gold-dark underline underline-offset-4">
                  Previous page
                </Link>
              ) : (
                <span />
              )}
              <span className="text-small text-slate-on-light">
                Page {page} of {pages}
              </span>
              {page < pages ? (
                <Link href={href(category, page + 1)} className="inline-flex min-h-11 items-center font-semibold text-gold-dark underline underline-offset-4">
                  Next page
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </Container>
      </Section>

      <Section tone="ivory">
        <Container className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
          <Heading level={2} size="h3">
            {ourWork.more.heading}
          </Heading>
          <Text size="lg" measure>
            {ourWork.more.text}
          </Text>
        </Container>
      </Section>

      {/* Never a link to this page itself: Services, whatever the readiness says. */}
      <FinalCta heading={ourWork.closing.heading} text={ourWork.closing.text} secondary={{ href: "/services", label: "Explore Our Services" }} />
    </>
  );
}
