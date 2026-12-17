import type { ContentImage } from "./services";

// Homepage copy (2.2). Headings: approved (Sections 1 & 2). Hero line and About paragraphs: exposphere.in, verbatim —
// draft, needs approval (they contain client claims: "measurable impact", "innovative technology", "measurable
// business outcomes"). Eyebrow and services intro: draft (Claude), confirmed service names only. Images: placeholders.
export const home = {
  metaTitle: "ExpoSphere · Where Every Moment Matters",
  metaDescription:
    "ExpoSphere Events, Mumbai: exhibitions and trade shows, corporate events, luxury weddings, concerts, brand activations, festivals, fashion shows and sports events.",
  hero: {
    eyebrow: "Exhibitions · Corporate Events · Brand Activations",
    headline: "Creating Experiences That Move Businesses & People", // live site, 2026-12-13 (Batch 16)
    text: "Premium exhibitions, events, entertainment and business platforms designed to create measurable impact.",
    image: {
      src: "/images/placeholder/home-hero.jpg",
      alt: "Audience watching a speaker on a large screen",
      placeholder: true,
    } satisfies ContentImage,
  },
  about: {
    heading: "More Than Events. We Create Experiences.",
    paragraphs: [
      "ExpoSphere Events Private Limited is a Mumbai-based experiential events, exhibitions, entertainment, and brand activation company dedicated to creating impactful platforms that connect businesses, brands, industries, and audiences.",
      "We specialize in conceptualizing, planning, organizing, and executing premium events across multiple industry segments. Our approach combines creativity, strategic planning, innovative technology, professional execution, and audience engagement to deliver memorable experiences and measurable business outcomes.",
    ],
    ctaLabel: "Discover Our Story",
    image: {
      src: "/images/placeholder/home-about.jpg",
      alt: "Banquet hall with round tables set for dinner",
      placeholder: true,
    } satisfies ContentImage,
  },
  // Reuses the Services page hero photo (no extra download).
  differentiatorsImage: {
    src: "/images/placeholder/services-hero.jpg",
    alt: "Stage lights shining across a dark event venue",
    placeholder: true,
  } satisfies ContentImage,
  approachCta: "Discover Our Approach",
  // Draft (Claude, 5.6); spec 2.6 gives only the CTA "View All Projects".
  featuredWork: {
    heading: "Featured Work",
    intro: "A closer look at some of the events we have planned and delivered.",
    ctaLabel: "View All Projects",
  },
  // Draft (Claude); spec gives no final-CTA copy.
  finalCta: {
    heading: "Let's Bring Your Vision to Life.",
    text: "Share your brief and we'll start the conversation.",
  },
  services: {
    heading: "Experiences Designed Around Your Vision.",
    intro: "From exhibitions and corporate events to weddings, entertainment and sport, explore what we do.",
    ctaLabel: "View All Services",
  },
} as const;
