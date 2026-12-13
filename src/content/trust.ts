// Trust section (2.3). EVERY record is a development placeholder (approved exception, 2026-12-12): fictional
// "Sample …"/"Example …" names, no real companies or people, no claims. Filtered out of production builds by
// publishable(); real, permission-cleared logos and testimonials must replace them before launch (Phase 6).
export type ClientLogo = {
  name: string;
  src: string;
  width: number;
  height: number;
  category: "client" | "partner" | "sponsor" | "venue";
  placeholder?: boolean;
};

export type Testimonial = {
  quote: string;
  person: string;
  designation: string;
  organisation: string;
  featured?: boolean;
  placeholder?: boolean;
};

export const trust = {
  heading: "Trusted Relationships. Meaningful Experiences.",
} as const;

const logo = (name: string, file: string): ClientLogo => ({
  name,
  src: `/images/placeholder/logos/${file}.svg`,
  width: 200,
  height: 64,
  category: "client",
  placeholder: true,
});

export const clientLogos: readonly ClientLogo[] = [
  logo("Sample Client Co.", "sample-client-co"),
  logo("Example Events Ltd", "example-events-ltd"),
  logo("Sample Brands Group", "sample-brands-group"),
  logo("Example Retail Co.", "example-retail-co"),
  logo("Sample Expo Partners", "sample-expo-partners"),
  logo("Example Hospitality", "example-hospitality"),
];

export const testimonials: readonly Testimonial[] = [
  {
    quote:
      "Placeholder testimonial. An approved quote from a real client will appear here once permission to publish it has been confirmed.",
    person: "Sample Person A",
    designation: "Marketing Lead",
    organisation: "Sample Client Co.",
    featured: true,
    placeholder: true,
  },
  {
    quote: "Placeholder testimonial. A short approved client quote will replace this text.",
    person: "Example Person B",
    designation: "HR Manager",
    organisation: "Example Events Ltd",
    placeholder: true,
  },
  {
    quote: "Placeholder testimonial. A short approved client quote will replace this text.",
    person: "Sample Person C",
    designation: "Brand Manager",
    organisation: "Sample Brands Group",
    placeholder: true,
  },
];
