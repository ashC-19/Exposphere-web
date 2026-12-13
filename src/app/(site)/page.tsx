import type { Metadata } from "next";
import { AboutPreview } from "@/components/home/AboutPreview";
import { HomeHero } from "@/components/home/HomeHero";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { TrustSection } from "@/components/home/TrustSection";
import { Differentiators } from "@/components/sections/Differentiators";
import { FinalCta } from "@/components/sections/FinalCta";
import { Button } from "@/components/ui";
import { pageReady } from "@/content/navigation";
import { home } from "@/content/home";

export const metadata: Metadata = {
  title: { absolute: home.metaTitle },
  description: home.metaDescription,
};

// Homepage (2.2 + 2.3): hero → About → Services → Differentiators → Trust → Final CTA. Featured work: Phase 5.
export default function Home() {
  return (
    <>
      <HomeHero />
      <AboutPreview />
      <ServicesPreview />
      <Differentiators image={home.differentiatorsImage}>
        {pageReady.about && (
          <Button href="/about#approach" variant="text" tone="dark" arrow className="mt-6">
            {home.approachCta}
          </Button>
        )}
      </Differentiators>
      <TrustSection />
      <FinalCta heading={home.finalCta.heading} text={home.finalCta.text} />
    </>
  );
}
