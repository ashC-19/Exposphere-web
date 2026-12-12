import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bodyScale, colours, radii, shadows, typeScale } from "./preview-data";

// Development-only reference of the design tokens (sub-module 1.4). Never linked; 404 in production.
export const metadata: Metadata = {
  title: "Design system · ExpoSphere (development only)",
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

      <section className="px-site py-section bg-midnight text-white" data-surface="dark" aria-labelledby="dark">
        <div className="mx-auto max-w-content">
          <h2 id="dark" className="text-section">On dark surfaces</h2>
          <p className="text-body-lg text-slate-on-dark mt-2 max-w-[65ch]">
            Secondary text uses slate-on-dark. Accents use Champagne Gold.
          </p>
          <p className="mt-6 flex flex-wrap gap-6">
            <a href="#dark" className="text-gold underline underline-offset-4">Focus me (gold ring)</a>
            <button type="button" className="rounded-control bg-gold text-midnight font-semibold px-6 h-12 transition-colors hover:bg-ivory">
              Gold button sample
            </button>
          </p>
        </div>
      </section>

      <section className="px-site py-section bg-deep-navy text-ivory" data-surface="dark" aria-labelledby="deep">
        <div className="mx-auto max-w-content">
          <h2 id="deep" className="text-h3">Deep Navy surface</h2>
          <p className="text-slate-on-dark mt-2">Footer and secondary dark sections.</p>
          <a href="#deep" className="inline-block mt-4 text-gold underline underline-offset-4">Focus me (gold ring)</a>
        </div>
      </section>

      <section className="px-site py-section" aria-labelledby="focus">
        <div className="mx-auto max-w-content">
          <h2 id="focus" className="text-h3">On light surfaces</h2>
          <p className="mt-6 flex flex-wrap gap-6">
            <a href="#focus" className="text-gold-dark underline underline-offset-4">Focus me (navy ring)</a>
            <button type="button" className="rounded-control border-2 border-midnight text-midnight font-semibold px-6 h-12 transition-colors hover:bg-midnight hover:text-white">
              Outline sample
            </button>
          </p>
          <p className="text-small text-slate mt-6">
            Components (buttons, fields, headings) are added in sub-module 1.5.
          </p>
        </div>
      </section>
    </main>
  );
}
