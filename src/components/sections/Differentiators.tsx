import { ClipboardList, Lightbulb, ScanSearch, Workflow, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { Container, Heading, PlaceholderBadge, Section, Text } from "@/components/ui";
import type { ContentImage } from "@/content/services";
import { differentiators, type DifferentiatorIcon } from "@/content/differentiators";

const icons: Record<DifferentiatorIcon, LucideIcon> = {
  lightbulb: Lightbulb,
  clipboard: ClipboardList,
  workflow: Workflow,
  scan: ScanSearch,
};

/** "Why Choose ExpoSphere?" on Deep Navy. Shared by About (2.4) and the homepage (2.3). */
export function Differentiators({ image, children }: { image?: ContentImage; children?: React.ReactNode }) {
  const d = differentiators;
  return (
    <Section tone="deep-navy">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="text-label font-semibold uppercase tracking-widest text-gold">{d.eyebrow}</p>
          <Heading level={2} className="mt-3">
            {d.heading}
          </Heading>
          <Text size="lg" tone="muted" measure className="mt-5">
            {d.statement}
          </Text>
          {children}
          {image && (
            <div className="relative mt-10 aspect-[4/3] overflow-hidden rounded-feature">
              {image.placeholder && <PlaceholderBadge label="Sample image" />}
              <Image src={image.src} alt={image.alt} width={1600} height={900} sizes="(min-width: 1024px) 40vw, 100vw" className="h-full w-full object-cover" />
            </div>
          )}
        </div>
        <ul className="grid gap-8 sm:grid-cols-2 lg:col-span-7 lg:gap-10">
          {d.items.map((item) => {
            const Icon = icons[item.icon];
            return (
              <li key={item.title} className="border-t border-white/15 pt-6">
                <Icon aria-hidden="true" size={28} strokeWidth={1.5} className="text-gold" />
                <h3 className="mt-4 font-heading text-h4 font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-body text-slate-on-dark">{item.description}</p>
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}
