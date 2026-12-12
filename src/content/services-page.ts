import type { ContentImage } from "./services";

// Services overview page copy (2.5). H1: spec (Sections 3 & 4 §3.3). Intro and CTA line: draft (Claude), factual only.
export const servicesPage = {
  title: "Experiences Designed Around Your Vision.",
  intro:
    "Eight specialist services, from exhibitions and corporate events to weddings, entertainment and sport. Explore each one below.",
  heroImage: {
    src: "/images/placeholder/services-hero.jpg",
    alt: "Stage lights shining across a dark event venue",
    placeholder: true,
  } satisfies ContentImage,
  ctaHeading: "Have an event in mind?",
  ctaText: "Tell us about it and we'll take it from there.",
} as const;
