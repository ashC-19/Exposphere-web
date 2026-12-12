// The 8 approved services (PROGRESS.md, service catalogue). Subject to C-2: catalogue changes edit this file only.
// tagline: live-site text (exposphere.in service panels), verbatim, used as the card description — draft, needs approval.
// image: free-licence placeholder (public/images/placeholder/SOURCES.md) — never ExpoSphere work.
export type ContentImage = { src: string; alt: string; placeholder?: boolean };
export type Service = { slug: string; name: string; tagline: string; image: ContentImage };

const placeholderImage = (slug: string, alt: string): ContentImage => ({
  src: `/images/placeholder/services/${slug}.jpg`,
  alt,
  placeholder: true,
});

export const services: readonly Service[] = [
  {
    slug: "exhibitions-trade-shows",
    name: "Exhibitions & Trade Shows",
    tagline: "Connecting Industries. Creating Opportunities.",
    image: placeholderImage("exhibitions-trade-shows", "Visitors talking with staff at an exhibition booth"),
  },
  {
    slug: "corporate-events",
    name: "Corporate Events",
    tagline: "Creating Experiences That Drive Business Forward.",
    image: placeholderImage("corporate-events", "Audience seated at a conference session"),
  },
  {
    slug: "luxury-weddings",
    name: "Luxury Weddings",
    tagline: "Celebrating Love. Creating Timeless Memories.",
    image: placeholderImage("luxury-weddings", "Wedding ceremony under a floral canopy"),
  },
  {
    slug: "concerts-entertainment",
    name: "Concerts & Entertainment",
    tagline: "Bringing People Together Through Entertainment.",
    image: placeholderImage("concerts-entertainment", "Crowd watching a performer under blue stage lights"),
  },
  {
    slug: "brand-activations",
    name: "Brand Activations",
    tagline: "Turning Brands into Experiences.",
    image: placeholderImage("brand-activations", "Presenter speaking to visitors at a branded venue"),
  },
  {
    slug: "festival-cultural-events",
    name: "Festival & Cultural Events",
    tagline: "Celebrating Culture. Bringing Communities Together.",
    image: placeholderImage("festival-cultural-events", "Crowd gathered with lit lamps at a festival"),
  },
  {
    slug: "fashion-shows",
    name: "Fashion Shows",
    tagline: "Where Creativity Meets the Runway.",
    image: placeholderImage("fashion-shows", "Model walking a runway under spotlights"),
  },
  {
    slug: "sports-events",
    name: "Sports Events",
    tagline: "Inspiring Performance. Building Connections.",
    image: placeholderImage("sports-events", "Runners taking part in a city marathon"),
  },
];
