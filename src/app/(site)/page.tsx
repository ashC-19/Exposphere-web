import type { Metadata } from "next";
import { AboutPreview } from "@/components/home/AboutPreview";
import { HomeHero } from "@/components/home/HomeHero";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { home } from "@/content/home";

export const metadata: Metadata = {
  title: { absolute: home.metaTitle },
  description: home.metaDescription,
};

// Homepage (2.2): hero → About preview → Services preview. 2.3 adds differentiators, trust and the final CTA.
export default function Home() {
  return (
    <>
      <HomeHero />
      <AboutPreview />
      <ServicesPreview />
    </>
  );
}
