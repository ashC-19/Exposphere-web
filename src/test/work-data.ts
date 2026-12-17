import type { ProjectCard, ProjectDetail } from "@/lib/work";

/** Test data for the Our Work pages (5.4). Fictional, like the development seed. */
export const card = (slug: string, category = "corporate-events", extra: Partial<ProjectCard> = {}): ProjectCard => ({
  slug,
  title: `Sample ${slug}`,
  category,
  shortDescription: `Short description of ${slug}.`,
  cover: { url: `/media/${slug}.jpg`, width: 1600, height: 1200, alt: `Cover of ${slug}` },
  featured: false,
  placeholder: false,
  ...extra,
});

export const detail = (extra: Partial<ProjectDetail> = {}): ProjectDetail => ({
  ...card("summit", "corporate-events", { clientName: "Sample Client Co.", location: "Sample City", eventDate: "2026-02-12" }),
  title: "Sample Leadership Summit",
  overview: "An overview paragraph.\n\nA second paragraph.",
  challenge: "The challenge:\n\n- first point\n- second point",
  approach: "<b>Our approach</b> in plain text.",
  execution: undefined,
  outcome: "",
  images: [
    { url: "/media/one.jpg", width: 1600, height: 900, alt: "Stage from the back of the hall", caption: "Main stage" },
    { url: "/media/two.jpg", width: 1200, height: 1600, alt: "Speaker at a lectern" },
  ],
  services: ["brand-activations"],
  related: [card("launch", "brand-activations")],
  previous: { slug: "garden", title: "Sample Garden Wedding" },
  ...extra,
});

import type { GalleryImage } from "@/lib/gallery";

/** Gallery test data (5.5): natural proportions vary with the id. */
export const galleryImage = (id: number, extra: Partial<GalleryImage> = {}): GalleryImage => ({
  id,
  image: { url: `/media/g${id}.jpg`, width: 1600, height: 900 + (id % 4) * 300, alt: `Gallery image ${id}` },
  category: "corporate-events",
  featured: false,
  placeholder: false,
  ...extra,
});
