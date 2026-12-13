import { ChevronDown } from "lucide-react";
import { Button, Container, Heading, HeroMedia } from "@/components/ui";
import { pageReady, type Readiness } from "@/content/navigation";
import { home } from "@/content/home";

// Hero (2.2): solid header above (HOME_HEADER_TRANSPARENT = false), so the height excludes the header.
export function HomeHero({ ready = pageReady }: { ready?: Readiness }) {
  const { hero } = home;
  return (
    <section
      data-surface="dark"
      className="relative isolate flex min-h-[clamp(560px,calc(100svh-4.5rem),720px)] items-center overflow-hidden bg-midnight text-white lg:min-h-[clamp(600px,calc(100svh-5rem),760px)]"
    >
      <HeroMedia image={hero.image} fade />
      <Container className="py-16 lg:py-24">
        <div className="max-w-3xl animate-hero-in">
          <p className="text-label font-semibold uppercase tracking-widest text-gold">{hero.eyebrow}</p>
          <Heading level={1} size="hero" className="mt-4">
            {hero.headline}
          </Heading>
          <p className="mt-6 max-w-[38rem] text-body-lg text-ivory">{hero.text}</p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Button href="/contact" arrow>
              Discuss Your Event
            </Button>
            {/* Interim secondary CTA until Our Work exists (Q-2.2-1, C-4). */}
            {ready.services && (
              <Button href="/services" variant="secondary" tone="dark">
                Explore Our Services
              </Button>
            )}
          </div>
        </div>
      </Container>
      <div data-scroll-indicator aria-hidden="true" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-ivory/80 md:block">
        <ChevronDown size={28} strokeWidth={1.5} className="animate-scroll-hint" />
      </div>
    </section>
  );
}
