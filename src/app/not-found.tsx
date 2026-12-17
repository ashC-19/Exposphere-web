import type { Metadata } from "next";
import { NotFoundContent } from "@/components/layout/NotFoundContent";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { siteReadiness } from "@/lib/readiness";

export const metadata: Metadata = { title: "Page not found" };

// Branded 404 for unknown URLs and unknown service slugs, inside the public site shell.
export default async function NotFound() {
  const ready = await siteReadiness();
  return (
    <>
      <SkipLink />
      <SiteHeader ready={ready} />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <NotFoundContent />
      </main>
      <SiteFooter ready={ready} />
    </>
  );
}
