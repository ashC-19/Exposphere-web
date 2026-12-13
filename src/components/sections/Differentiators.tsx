import { ClipboardList, Lightbulb, ScanSearch, Workflow, type LucideIcon } from "lucide-react";
import { Container, Heading, Section, Text } from "@/components/ui";
import { differentiators, type DifferentiatorIcon } from "@/content/differentiators";

const icons: Record<DifferentiatorIcon, LucideIcon> = {
  lightbulb: Lightbulb,
  clipboard: ClipboardList,
  workflow: Workflow,
  scan: ScanSearch,
};

/** "Why Choose ExpoSphere?" on Deep Navy. Shared by About (2.4) and the homepage (2.3). */
export function Differentiators({ children }: { children?: React.ReactNode }) {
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
