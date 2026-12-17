import type { Metadata } from "next";
import { AboutPreview } from "@/components/home/AboutPreview";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { HomeHero } from "@/components/home/HomeHero";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { TrustSection } from "@/components/home/TrustSection";
import { Differentiators } from "@/components/sections/Differentiators";
import { FinalCta } from "@/components/sections/FinalCta";
import { Button } from "@/components/ui";
import { home } from "@/content/home";
import { siteReadiness } from "@/lib/readiness";
import { loadProjects, whenAvailable } from "@/lib/work";

export const metadata: Metadata = {
  title: { absolute: home.metaTitle },
  description: home.metaDescription,
};

// Homepage (2.2 + 2.3 + 5.6): hero → About → Services → Featured Work (when live) → Differentiators → Trust → Final CTA.
export default async function Home() {
  const [ready, projects] = await Promise.all([siteReadiness(), whenAvailable(loadProjects())]);
  return (
    <>
      <HomeHero ready={ready} />
      <AboutPreview ready={ready} />
      <ServicesPreview ready={ready} />
      <FeaturedWork projects={projects} />
      <Differentiators image={home.differentiatorsImage}>
        {ready.about && (
          <Button href="/about#approach" variant="text" tone="dark" arrow className="mt-6">
            {home.approachCta}
          </Button>
        )}
      </Differentiators>
      <TrustSection />
      <FinalCta heading={home.finalCta.heading} text={home.finalCta.text} ready={ready} />
    </>
  );
}
