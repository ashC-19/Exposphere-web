import { Container, Heading, Section } from "@/components/ui";
import { mediaUrl, type PublicImage } from "@/lib/work";
import { ProjectGalleryViewer } from "./ProjectGalleryViewer";

/**
 * Editorial case-study gallery: the first image large, the rest in a supporting grid, captions below; each image opens
 * the shared lightbox (5.5). Image addresses are resolved here, on the server.
 */
export function ProjectGallery({ images, heading, unoptimized }: { images: PublicImage[]; heading: string; unoptimized?: boolean }) {
  if (images.length === 0) return null;
  return (
    <Section tone="ivory" aria-labelledby="project-gallery">
      <Container>
        <Heading level={2} size="h3" id="project-gallery">
          {heading}
        </Heading>
        <ProjectGalleryViewer
          unoptimized={unoptimized}
          images={images.map((image, i) => ({
            id: String(i),
            src: mediaUrl(image.url),
            width: image.width,
            height: image.height,
            alt: image.alt,
            caption: image.caption,
          }))}
        />
      </Container>
    </Section>
  );
}
