import { describe, expect, it } from "vitest";
import { services } from "./services";
import { servicesPage } from "./services-page";
import { home } from "./home";
import { about } from "./about";
import { clientLogos, testimonials } from "./trust";

/**
 * Placeholder inventory (X-3). Lists every record still marked `placeholder: true`.
 * Phase 6 launch check: this list must be empty (or each item approved) before go-live.
 */
const inventory = [...new Set([
  ...services.filter((s) => s.image.placeholder).map((s) => `image: ${s.image.src}`),
  ...(servicesPage.heroImage.placeholder ? [`image: ${servicesPage.heroImage.src}`] : []),
  ...[home.hero.image, home.about.image, home.differentiatorsImage, about.introduction.image].filter((i) => i.placeholder).map((i) => `image: ${i.src}`),
  ...clientLogos.filter((l) => l.placeholder).map((l) => `logo: ${l.name}`),
  ...testimonials.filter((t) => t.placeholder).map((t) => `testimonial: ${t.person}`),
])];

describe("placeholder inventory", () => {
  it("is up to date (update this list when placeholders are added or replaced)", () => {
    expect(inventory).toEqual([
      "image: /images/placeholder/services/exhibitions-trade-shows.jpg",
      "image: /images/placeholder/services/corporate-events.jpg",
      "image: /images/placeholder/services/luxury-weddings.jpg",
      "image: /images/placeholder/services/concerts-entertainment.jpg",
      "image: /images/placeholder/services/brand-activations.jpg",
      "image: /images/placeholder/services/festival-cultural-events.jpg",
      "image: /images/placeholder/services/fashion-shows.jpg",
      "image: /images/placeholder/services/sports-events.jpg",
      "image: /images/placeholder/services-hero.jpg",
      "image: /images/placeholder/home-hero.jpg",
      "image: /images/placeholder/home-about.jpg",
      "logo: Sample Client Co.",
      "logo: Example Events Ltd",
      "logo: Sample Brands Group",
      "logo: Example Retail Co.",
      "logo: Sample Expo Partners",
      "logo: Example Hospitality",
      "testimonial: Sample Person A",
      "testimonial: Example Person B",
      "testimonial: Sample Person C",
    ]);
  });
});
