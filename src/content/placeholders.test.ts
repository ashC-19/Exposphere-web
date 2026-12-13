import { describe, expect, it } from "vitest";
import { services } from "./services";
import { servicesPage } from "./services-page";
import { home } from "./home";
import { about } from "./about";

/**
 * Placeholder inventory (X-3). Lists every record still marked `placeholder: true`.
 * Phase 6 launch check: this list must be empty (or each item approved) before go-live.
 */
const inventory = [...new Set([
  ...services.filter((s) => s.image.placeholder).map((s) => `image: ${s.image.src}`),
  ...(servicesPage.heroImage.placeholder ? [`image: ${servicesPage.heroImage.src}`] : []),
  ...[home.hero.image, home.about.image, about.introduction.image].filter((i) => i.placeholder).map((i) => `image: ${i.src}`),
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
    ]);
  });
});
