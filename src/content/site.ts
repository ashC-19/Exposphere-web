// Company, contact and social details shown site-wide.
// Contact data: approved in PROGRESS.md (live-site data). Social URLs: copied from the exposphere.in footer on
// 2026-12-13 with share-tracking parameters removed; to be confirmed by the owner (TC-2.1-21).
export const site = {
  shortName: "ExpoSphere",
  legalName: "ExpoSphere Events Private Limited",
  tagline: "WHERE EVERY MOMENT MATTERS.",
  contact: {
    email: "info@exposphere.in",
    phoneDisplay: "+91 75063 83386",
    phoneHref: "tel:+917506383386",
    address: "Shivlane, Versova, Andheri West, Mumbai-400061",
  },
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/exposphere-events-a687633a0" },
    { label: "Instagram", href: "https://www.instagram.com/exposphereevents" },
    { label: "X", href: "https://x.com/ExpoSphereevent" },
    { label: "Facebook", href: "https://www.facebook.com/share/1bbp9Edpkc/" },
    { label: "YouTube", href: "https://youtube.com/@exposphereevents" },
  ],
} as const;
