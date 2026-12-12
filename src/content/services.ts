// The 8 approved services (PROGRESS.md, service catalogue). Names, slugs (Q-2.6-1) and order only;
// descriptions arrive in 2.5. Subject to C-2: catalogue changes edit this file only.
export type Service = { slug: string; name: string };

export const services: readonly Service[] = [
  { slug: "exhibitions-trade-shows", name: "Exhibitions & Trade Shows" },
  { slug: "corporate-events", name: "Corporate Events" },
  { slug: "luxury-weddings", name: "Luxury Weddings" },
  { slug: "concerts-entertainment", name: "Concerts & Entertainment" },
  { slug: "brand-activations", name: "Brand Activations" },
  { slug: "festival-cultural-events", name: "Festival & Cultural Events" },
  { slug: "fashion-shows", name: "Fashion Shows" },
  { slug: "sports-events", name: "Sports Events" },
];
