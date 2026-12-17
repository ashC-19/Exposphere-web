import Image from "next/image";
import { Container, Heading, Section } from "@/components/ui";
import { mediaUrl, type PublicImage } from "@/lib/work";

/**
 * Editorial case-study gallery: the first image large, the rest in a supporting grid, captions below.
 * The lightbox is added with the Gallery page (5.5).
 */
export function ProjectGallery({ images, heading, unoptimized }: { images: PublicImage[]; heading: string; unoptimized?: boolean }) {
  if (images.length === 0) return null;
  const [lead, ...rest] = images;
  return (
    <Section tone="ivory" aria-labelledby="project-gallery">
      <Container>
        <Heading level={2} size="h3" id="project-gallery">
          {heading}
        </Heading>
        <div className="mt-8 flex flex-col gap-card">
          <Figure image={lead} sizes="(min-width: 1280px) 1200px, 100vw" unoptimized={unoptimized} preferWide />
          {rest.length > 0 && (
            <div className="grid gap-card sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((image) => (
                <Figure key={image.url} image={image} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" unoptimized={unoptimized} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}

function Figure({ image, sizes, unoptimized, preferWide = false }: { image: PublicImage; sizes: string; unoptimized?: boolean; preferWide?: boolean }) {
  return (
    <figure className="flex flex-col gap-2">
      <div className={preferWide ? "overflow-hidden rounded-feature bg-white" : "aspect-[4/3] overflow-hidden rounded-card bg-white"}>
        <Image
          src={mediaUrl(image.url)}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          unoptimized={unoptimized}
          className={preferWide ? "max-h-[75vh] w-full object-cover" : "h-full w-full object-cover"}
        />
      </div>
      {image.caption && <figcaption className="text-small text-slate-on-light">{image.caption}</figcaption>}
    </figure>
  );
}
