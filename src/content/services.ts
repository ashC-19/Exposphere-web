// The 8 approved services (PROGRESS.md, service catalogue). Subject to C-2: catalogue changes edit this file only.
// tagline, overview, includes: live-site text (exposphere.in service panels), verbatim — draft, needs approval.
// tagline = card description and detail-page intro; overview = detail-page overview; includes = "What this can include".
// related: proposed by Claude (2.6), for owner approval.
// image: free-licence placeholder (public/images/placeholder/SOURCES.md) — never ExpoSphere work.
export type ContentImage = { src: string; alt: string; placeholder?: boolean };
export type Service = {
  slug: string;
  name: string;
  tagline: string;
  image: ContentImage;
  /** Required for a detail page (minimum content rule). */
  overview?: string;
  includes?: string[];
  related?: string[];
};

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
    overview:
      "We conceptualise and organise large-scale exhibitions and trade shows that bring businesses, brands, buyers and industry professionals together. Our expertise covers complete exhibition planning, venue management, exhibitor coordination, stall layout planning, infrastructure development, branding, visitor engagement and on-ground operations.",
    includes: ["Trade Shows & Industry Exhibitions", "Real Estate & Property Exhibitions", "Consumer & Lifestyle Exhibitions", "B2B & B2C Exhibitions", "Exhibition Infrastructure & Venue Management", "Exhibitor & Visitor Management"],
    related: ["corporate-events", "brand-activations", "festival-cultural-events"],
  },
  {
    slug: "corporate-events",
    name: "Corporate Events",
    tagline: "Creating Experiences That Drive Business Forward.",
    image: placeholderImage("corporate-events", "Audience seated at a conference session"),
    overview:
      "We deliver professionally curated corporate events that strengthen business relationships, celebrate achievements and create meaningful engagement. From intimate executive meetings to large-scale corporate conventions, we manage every detail to ensure a seamless and impactful experience.",
    includes: ["Corporate Conferences & Summits", "Annual General Meetings & Business Meets", "Product Launches & Brand Announcements", "Award Ceremonies & Recognition Events", "Dealer & Distributor Meets", "Employee Engagement & Corporate Celebrations", "Seminars & Networking Events"],
    related: ["exhibitions-trade-shows", "brand-activations", "concerts-entertainment"],
  },
  {
    slug: "luxury-weddings",
    name: "Luxury Weddings",
    tagline: "Celebrating Love. Creating Timeless Memories.",
    image: placeholderImage("luxury-weddings", "Wedding ceremony under a floral canopy"),
    overview:
      "We create extraordinary wedding experiences that reflect individual styles, traditions and aspirations. From concept development and venue selection to décor, entertainment, hospitality and complete event coordination, we bring every celebration to life with elegance and attention to detail.",
    includes: ["Luxury & Destination Weddings", "Wedding Planning & Management", "Wedding Décor & Thematic Styling", "Engagement & Pre-Wedding Celebrations", "Reception & Grand Celebrations", "Entertainment & Artist Management", "Guest Hospitality & Logistics"],
    related: ["festival-cultural-events", "concerts-entertainment", "fashion-shows"],
  },
  {
    slug: "concerts-entertainment",
    name: "Concerts & Entertainment",
    tagline: "Bringing People Together Through Entertainment.",
    image: placeholderImage("concerts-entertainment", "Crowd watching a performer under blue stage lights"),
    overview:
      "We produce high-energy entertainment experiences that bring artists, audiences and brands together. From intimate live performances to large-scale concerts, we manage production, stage design, artist coordination, technical infrastructure and audience experiences.",
    includes: ["Live Music Concerts", "Celebrity & Artist Performances", "Musical Festivals", "Stand-Up Comedy Shows", "Live Entertainment Productions", "Stage, Sound & Lighting Management", "Artist & Talent Management"],
    related: ["festival-cultural-events", "brand-activations", "fashion-shows"],
  },
  {
    slug: "brand-activations",
    name: "Brand Activations",
    tagline: "Turning Brands into Experiences.",
    image: placeholderImage("brand-activations", "Presenter speaking to visitors at a branded venue"),
    overview:
      "We create engaging brand experiences that connect businesses with their target audiences through creativity, interaction and experiential marketing. Our activations are designed to increase brand visibility, encourage audience participation and create lasting brand recall.",
    includes: ["Experiential Brand Activations", "Product Launches & Demonstrations", "Mall & Retail Activations", "Roadshows & Promotional Campaigns", "Sampling & Consumer Engagement", "Corporate Brand Experiences", "Interactive Installations & Campaigns"],
    related: ["exhibitions-trade-shows", "corporate-events", "concerts-entertainment"],
  },
  {
    slug: "festival-cultural-events",
    name: "Festival & Cultural Events",
    tagline: "Celebrating Culture. Bringing Communities Together.",
    image: placeholderImage("festival-cultural-events", "Crowd gathered with lit lamps at a festival"),
    overview:
      "We organise vibrant festivals and cultural celebrations that bring communities together through traditions, art, music, food and entertainment. From traditional celebrations to contemporary public festivals, we create engaging environments that celebrate culture and deliver memorable audience experiences.",
    includes: ["Cultural & Traditional Festivals", "Public & Community Celebrations", "Religious & Festive Events", "Food & Lifestyle Festivals", "Music & Dance Festivals", "Thematic & Seasonal Celebrations", "Community Engagement Events"],
    related: ["concerts-entertainment", "luxury-weddings", "sports-events"],
  },
  {
    slug: "fashion-shows",
    name: "Fashion Shows",
    tagline: "Where Creativity Meets the Runway.",
    image: placeholderImage("fashion-shows", "Model walking a runway under spotlights"),
    overview:
      "We curate sophisticated fashion events that bring designers, models, brands and fashion enthusiasts together. From runway concepts and stage production to backstage coordination and designer management, we deliver professionally executed fashion experiences.",
    includes: ["Fashion Shows & Runway Productions", "Designer Collection Launches", "Fashion Weeks & Fashion Events", "Lifestyle & Luxury Brand Showcases", "Model & Talent Coordination", "Stage, Lighting & Production Design", "Backstage & Event Management"],
    related: ["brand-activations", "concerts-entertainment", "luxury-weddings"],
  },
  {
    slug: "sports-events",
    name: "Sports Events",
    tagline: "Inspiring Performance. Building Connections.",
    image: placeholderImage("sports-events", "Runners taking part in a city marathon"),
    overview:
      "We organise dynamic sporting events that encourage participation, competition, teamwork and community engagement. From corporate sporting tournaments to large-scale public sporting experiences, we manage planning, infrastructure, participant coordination and event-day operations.",
    includes: ["Corporate Sports Tournaments", "Cricket & Football Championships", "Marathon & Fitness Events", "Indoor & Outdoor Sporting Events", "Sports Leagues & Competitions", "Award Ceremonies & Sports Celebrations", "Sports Sponsorship & Partner Management"],
    related: ["corporate-events", "festival-cultural-events", "brand-activations"],
  },
];

/** Minimum content rule (2.6): a service gets a page only with an intro (tagline) and an overview. */
export const hasDetailPage = (s: Service) => !!s.tagline?.trim() && !!s.overview?.trim();

export const detailServices = (list: readonly Service[] = services) => list.filter(hasDetailPage);

export const getService = (slug: string) => services.find((s) => s.slug === slug);

export const relatedServices = (s: Service) =>
  (s.related ?? [])
    .filter((slug) => slug !== s.slug)
    .map(getService)
    .filter((r): r is Service => !!r && hasDetailPage(r))
    .slice(0, 3);
