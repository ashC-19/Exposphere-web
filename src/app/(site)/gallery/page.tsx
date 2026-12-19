import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Heading, HeroMedia, Section, Text } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { FinalCta } from "@/components/sections/FinalCta";
import { GalleryBrowser } from "@/components/gallery/GalleryBrowser";
import type { LightboxImage } from "@/components/gallery/Lightbox";
import { Showreel } from "@/components/gallery/Showreel";
import { gallery as copy, showreel } from "@/content/gallery";
import { GALLERY_STEP, galleryFilters, galleryLive, loadGallery, selectGalleryCategory, shownCount, type GalleryImage } from "@/lib/gallery";
import { loadProjects, mediaUrl, ourWorkLive, projectHref } from "@/lib/work";

type Props = { searchParams: Promise<{ category?: string | string[]; count?: string | string[]; image?: string | string[] }> };

export const metadata: Metadata = { title: "Gallery", description: copy.metaDescription, alternates: { canonical: "/gallery" } };

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

const href = (category: string | null) => (category ? `/gallery?${new URLSearchParams({ category })}` : "/gallery");

const toLightbox = (item: GalleryImage): LightboxImage => ({
  id: String(item.id),
  src: mediaUrl(item.image.url),
  width: item.image.width,
  height: item.image.height,
  alt: item.image.alt,
  caption: item.image.caption ?? undefined,
  credit: item.credit ?? undefined,
  project: item.project ? { href: projectHref(item.project.slug), title: item.project.title } : undefined,
  placeholder: item.placeholder,
});

/** Gallery (5.5): published images in the manual order; filters and "Load more" are links (they work without JavaScript). */
export default async function GalleryPage({ searchParams }: Props) {
  const search = await searchParams;
  const projects = await loadProjects();
  const workLive = ourWorkLive(projects);
  // "View project" only for case studies this site shows.
  const all = await loadGallery({ shownProjects: new Set(workLive ? projects.map((p) => p.slug) : []) });
  if (!galleryLive(all)) notFound(); // Q-5.0-3: no thin destination before 12 published images

  const filters = galleryFilters(all);
  const { category, images } = filters.length > 0 ? selectGalleryCategory(all, one(search.category)) : { category: null, images: all };
  // The highlights collection leads the unfiltered view; a filtered view is one plain grid.
  const highlights = category ? [] : images.filter((i) => i.featured);
  const items = category ? images : images.filter((i) => !i.featured);
  const ordered = [...highlights, ...items];

  const askedImage = one(search.image);
  const opened = askedImage ? ordered.findIndex((i) => String(i.id) === askedImage) : -1;
  let count = shownCount(one(search.count), items.length);
  const inGrid = opened - highlights.length;
  if (inGrid >= count) count = Math.min(items.length, Math.ceil((inGrid + 1) / GALLERY_STEP) * GALLERY_STEP);

  const heroImage = ordered[0];
  return (
    <>
      <section data-surface="dark" className="relative isolate overflow-hidden bg-midnight text-white">
        <HeroMedia image={{ src: mediaUrl(heroImage.image.url), alt: "", placeholder: heroImage.placeholder }} />
        <Container className="py-16 lg:py-24">
          <Heading level={1} className="max-w-3xl">
            {copy.heading}
          </Heading>
          <Text size="lg" measure className="mt-4 text-ivory">
            {copy.intro}
          </Text>
        </Container>
      </section>

      <Section>
        <Container className="flex flex-col gap-10">
          {filters.length > 0 && (
            <nav aria-label="Filter images by category">
              <ul className="flex flex-wrap gap-3">
                {[{ slug: null, label: "All images" }, ...filters.map((f) => ({ slug: f.slug, label: `${f.name} (${f.count})` }))].map((f) => {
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
          <GalleryBrowser
            key={`${category ?? "all"}:${askedImage ?? ""}`}
            highlights={highlights.map(toLightbox)}
            items={items.map(toLightbox)}
            initialCount={count}
            initialImage={opened >= 0 ? opened : null}
            step={GALLERY_STEP}
            category={category}
            highlightsHeading={copy.highlights}
          />
        </Container>
      </Section>

      {showreel && (
        <Section tone="ivory" aria-labelledby="showreel">
          <Container className="flex flex-col gap-8">
            <Heading level={2} size="h3" id="showreel">
              {copy.showreelHeading}
            </Heading>
            <Showreel videoId={showreel.videoId} title={showreel.title} poster={showreel.poster} />
          </Container>
        </Section>
      )}

      <FinalCta
        heading={copy.closing.heading}
        text={copy.closing.text}
        secondary={workLive ? { href: "/our-work", label: "Explore Our Work" } : undefined}
      />
    </>
  );
}
