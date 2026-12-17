import { ChevronDown } from "lucide-react";
import { Button, Container, Heading, HeroMedia } from "@/components/ui";
import { HOME_HEADER_TRANSPARENT, pageReady, type Readiness } from "@/content/navigation";
import { cx } from "@/components/ui/cx";
import { home } from "@/content/home";

// Hero (2.2). With the transparent header (Batch 16) the hero runs up under it (header 4 rem / 4.5 rem from 1024 px),
// so its height includes the header; otherwise it sits below a solid header.
export function HomeHero({ ready = pageReady, underHeader = HOME_HEADER_TRANSPARENT }: { ready?: Readiness; underHeader?: boolean }) {
  const { hero } = home;
  return (
    <section
      data-surface="dark"
      data-under-header={underHeader || undefined}
      className={cx(
        "relative isolate flex items-center overflow-hidden bg-midnight text-white",
        underHeader
          ? "-mt-16 min-h-[clamp(624px,100svh,784px)] pt-16 lg:-mt-18 lg:min-h-[clamp(672px,100svh,832px)] lg:pt-18"
          : "min-h-[clamp(560px,calc(100svh-4.5rem),720px)] lg:min-h-[clamp(600px,calc(100svh-5rem),760px)]",
      )}
    >
      <HeroMedia image={hero.image} fade topScrim={underHeader} />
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
            {/* Explore Our Work once Our Work is live (5.6); Explore Our Services before (Q-2.2-1, C-4). */}
            {ready.ourWork ? (
              <Button href="/our-work" variant="secondary" tone="dark">
                Explore Our Work
              </Button>
            ) : (
              ready.services && (
                <Button href="/services" variant="secondary" tone="dark">
                  Explore Our Services
                </Button>
              )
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
