import { detailServices } from "./services";

// Which destinations exist. Header, footer and CTAs link only to ready pages (X-6, C-4).
// Flip a flag in the batch that ships the page: contact → Batch 9, services → 10, serviceDetails → 11, about → 13.
// Our Work and Gallery arrive in Phase 5.
export type PageKey = "about" | "services" | "serviceDetails" | "ourWork" | "gallery" | "contact";
export type Readiness = Record<PageKey, boolean>;

export const pageReady: Readiness = {
  about: true, // Batch 13 (2.4)
  services: true, // Batch 10 (2.5)
  serviceDetails: true, // Batch 11 (2.6)
  ourWork: false,
  gallery: false,
  contact: true, // Batch 9 (2.7)
};

export const allReady: Readiness = {
  about: true,
  services: true,
  serviceDetails: true,
  ourWork: true,
  gallery: true,
  contact: true,
};

// The homepage header turns transparent over the hero only once a dark-background logo exists (Q-2.1-1).
export const HOME_HEADER_TRANSPARENT = false;

export type NavLink = { label: string; href: string };
export type NavItem = NavLink & { children?: NavLink[] };

const primary: (NavLink & { key: PageKey })[] = [
  { key: "about", label: "About Us", href: "/about" },
  { key: "services", label: "Services", href: "/services" },
  { key: "ourWork", label: "Our Work", href: "/our-work" },
  { key: "gallery", label: "Gallery", href: "/gallery" },
  { key: "contact", label: "Contact", href: "/contact" },
];

export const serviceHref = (slug: string) => `/services/${slug}`;

export function buildNav(ready: Readiness): NavItem[] {
  return primary
    .filter((item) => ready[item.key])
    .map(({ label, href, key }) =>
      key === "services" && ready.serviceDetails
        ? {
            label,
            href,
            children: [{ label: "All Services", href }, ...detailServices().map((s) => ({ label: s.name, href: serviceHref(s.slug) }))],
          }
        : { label, href },
    );
}

export function ctaFor(ready: Readiness): NavLink | null {
  return ready.contact ? { label: "Discuss Your Event", href: "/contact" } : null;
}

export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
