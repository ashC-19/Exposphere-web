import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackendStatus } from "@/components/BackendStatus";
import { Mail } from "lucide-react";
import { Button, Container, Heading, Icon, Section, Spinner, Text, TextArea, TextField } from "@/components/ui";
import { bodyScale, colours, radii, shadows, typeScale } from "./preview-data";
import { ComponentsPreview } from "./ComponentsPreview";

// Development-only reference of the design tokens (sub-module 1.4). Never linked; 404 in production.
export const metadata: Metadata = {
  title: "Design system (development only)",
  robots: { index: false, follow: false },
};

const sample = "Where every moment matters";

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="flex-1">
      <section className="px-site py-section">
        <div className="mx-auto max-w-content">
          <p className="text-label uppercase text-gold-dark font-semibold">Development only</p>
          <h1 className="text-page mt-2">Design system</h1>
          <p className="text-body-lg text-slate mt-4 max-w-[65ch]">
            Brand tokens from <code>src/styles/tokens.css</code>. Use Tab to check focus rings on light and dark
            surfaces.
          </p>
          <div className="mt-4">
            <BackendStatus />
          </div>
        </div>
      </section>

      <section className="px-site py-section bg-ivory" aria-labelledby="colours">
        <div className="mx-auto max-w-content">
          <h2 id="colours" className="text-section">Colours</h2>
          <ul className="mt-8 grid gap-card sm:grid-cols-2 lg:grid-cols-3">
            {colours.map((c) => (
              <li key={c.token} className="rounded-card bg-white shadow-card overflow-hidden">
                <div className="h-20 border-b border-slate/20" style={{ backgroundColor: `var(--color-${c.token})` }} />
                <div className="p-4">
                  <p className="font-heading font-semibold">{c.name}</p>
                  <p className="text-small text-slate">
                    <code>{c.token}</code> · {c.hex}
                  </p>
                  <p className="text-small mt-1">{c.use}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-site py-section" aria-labelledby="typography">
        <div className="mx-auto max-w-content">
          <h2 id="typography" className="text-section">Typography</h2>
          <p className="text-slate mt-2">Headings: Manrope · Body and UI: Inter. Sizes are desktop / mobile.</p>
          <div className="mt-8 space-y-6">
            {typeScale.map((t) => (
              <div key={t.className}>
                <p className="text-label uppercase text-slate">{t.label}</p>
                <p className={`${t.className} font-heading font-bold`}>{sample}</p>
              </div>
            ))}
            {bodyScale.map((t) => (
              <div key={t.className}>
                <p className="text-label uppercase text-slate">{t.label}</p>
                <p className={t.className}>
                  Sample body text for checking size, line height and readability.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-site py-section bg-ivory" aria-labelledby="shape">
        <div className="mx-auto max-w-content">
          <h2 id="shape" className="text-section">Shape, shadow and spacing</h2>
          <div className="mt-8 grid gap-card sm:grid-cols-3">
            {radii.map((r) => (
              <div key={r.className} className={`${r.className} bg-white border border-slate/30 p-6`}>
                <p className="text-small">{r.label}</p>
              </div>
            ))}
            {shadows.map((s) => (
              <div key={s.className} className={`${s.className} rounded-card bg-white p-6`}>
                <p className="text-small">Shadow · {s.label}</p>
              </div>
            ))}
          </div>
          <p className="text-small text-slate-on-light mt-6">
            Side padding 20 → 64px, section padding 56 → 112px and card gap 16 → 24px change at 768, 1024 and
            1280px. Resize the window to check.
          </p>
        </div>
      </section>

      <Section aria-labelledby="buttons">
        <Container>
          <Heading level={2} id="buttons">Buttons</Heading>
          <Text tone="muted" className="mt-2">Four approved variants. Primary is the main call to action.</Text>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button href="#buttons" arrow>Discuss Your Event</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="dark">Dark</Button>
            <Button variant="text" arrow>Text link</Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Button disabled>Disabled button</Button>
            <Button href="#buttons" variant="secondary" disabled>Disabled link</Button>
          </div>
        </Container>
      </Section>

      <Section tone="midnight" aria-labelledby="dark">
        <Container>
          <Heading level={2} id="dark">On Midnight Navy</Heading>
          <Text size="lg" tone="muted" measure className="mt-2">
            Muted text switches to slate-on-dark; focus rings turn gold.
          </Text>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button href="#dark" arrow>Primary</Button>
            <Button variant="secondary" tone="dark">Secondary</Button>
            <Button variant="text" tone="dark">Text link</Button>
            <Spinner />
          </div>
        </Container>
      </Section>

      <Section tone="deep-navy" aria-labelledby="deep">
        <Container>
          <Heading level={3} id="deep">On Deep Navy</Heading>
          <Text tone="muted" className="mt-2">Footer and secondary dark sections.</Text>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button variant="secondary" tone="dark">Secondary</Button>
            <Button variant="text" tone="dark" arrow>Text link</Button>
          </div>
        </Container>
      </Section>

      <Section tone="ivory" aria-labelledby="fields">
        <Container>
          <Heading level={2} id="fields">Form fields</Heading>
          <Text tone="muted" className="mt-2">Labels are always visible. Errors use text and an icon, never colour alone.</Text>
          <div className="mt-8 grid max-w-2xl gap-6">
            <TextField label="Full name" name="sampleName" required autoComplete="off" />
            <TextField label="Email address" name="sampleEmail" type="email" required hint="Sample hint text" error="Enter a valid email address" defaultValue="name@" autoComplete="off" />
            <TextArea label="Message" name="sampleMessage" hint="Sample hint text" />
          </div>
        </Container>
      </Section>

      <Section aria-labelledby="misc">
        <Container>
          <Heading level={2} id="misc">Headings, text, icons and loading</Heading>
          <div className="mt-8 space-y-4">
            <Heading level={3} size="h4">Level 3 heading shown at H4 size</Heading>
            <Text size="lg">Body large text.</Text>
            <Text>Body text.</Text>
            <Text size="sm" tone="muted">Small muted text.</Text>
            <Text size="label" className="text-gold-dark">Label text</Text>
            <p className="flex items-center gap-4">
              <Icon icon={Mail} size="sm" />
              <Icon icon={Mail} size="md" />
              <Icon icon={Mail} size="lg" label="Email" />
              <Spinner label="Loading sample" />
            </p>
          </div>
        </Container>
      </Section>

      <Section tone="ivory" aria-labelledby="cards">
        <Container>
          <ComponentsPreview />
        </Container>
      </Section>
    </main>
  );
}
