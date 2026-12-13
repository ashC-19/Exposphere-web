import type { ContentImage } from "./services";

// About Us (2.4). Sections render only when they have content (no invented story, mission, values or team).
// H1: approved (C-1). Introduction + vision: exposphere.in, verbatim — draft, needs client approval.
// Hero intro, section labels, approach intro and closing line: draft (Claude). Closing heading: live site, verbatim.
export type AboutData = {
  hero: { heading: string; intro: string };
  introduction: { heading: string; paragraphs: readonly string[]; image: ContentImage };
  story: readonly string[];
  vision?: string;
  mission?: string;
  values: readonly { title: string; description: string }[];
  team: readonly { name: string; role: string }[];
  approachIntro: string;
  closing: { heading: string; text: string };
};

export const about: AboutData = {
  hero: {
    heading: "Creating Experiences That Matter.",
    intro: "A Mumbai-based events, exhibitions, entertainment and brand activation company.",
  },
  introduction: {
    heading: "Who We Are",
    paragraphs: [
      "ExpoSphere Events Private Limited is a Mumbai-based experiential events, exhibitions, entertainment, and brand activation company dedicated to creating impactful platforms that connect businesses, brands, industries, and audiences.",
      "We specialize in conceptualizing, planning, organizing, and executing premium events across multiple industry segments. Our approach combines creativity, strategic planning, innovative technology, professional execution, and audience engagement to deliver memorable experiences and measurable business outcomes.",
    ],
    // Reuses the homepage About photo (no extra download).
    image: { src: "/images/placeholder/home-about.jpg", alt: "Banquet hall with round tables set for dinner", placeholder: true },
  },
  story: [], // Not on the live site; needs client input.
  vision:
    "Our vision is to establish ExpoSphere as one of India's leading experiential events and exhibition companies, building scalable event properties and creating sustained opportunities for businesses, sponsors, exhibitors, investors, and communities.",
  mission: undefined, // Not on the live site; needs client input.
  values: [], // Official values needed (Q-2.4-2).
  team: [], // Conditional on genuine, approved content.
  approachIntro: "How an event moves from the first brief to delivery.",
  closing: {
    heading: "Let's Create Something Extraordinary.",
    text: "Tell us about your event and we'll take it from there.",
  },
};
