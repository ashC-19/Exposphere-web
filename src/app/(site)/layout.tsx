import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { siteReadiness } from "@/lib/readiness";

// Public site shell: skip link → header → main → footer. /design-system stays outside this group.
// Navigation follows the published content (5.6): Our Work and Gallery links appear once their pages are live.
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const ready = await siteReadiness();
  return (
    <>
      <SkipLink />
      <SiteHeader ready={ready} />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter ready={ready} />
    </>
  );
}
