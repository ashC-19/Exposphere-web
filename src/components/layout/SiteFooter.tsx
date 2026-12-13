import Link from "next/link";
import type { ReactNode } from "react";
import { buildNav, ctaFor, pageReady, serviceHref, type Readiness } from "@/content/navigation";
import { detailServices } from "@/content/services";
import { site } from "@/content/site";
import { Button } from "@/components/ui";
import { Logo } from "./Logo";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-body text-label font-semibold uppercase tracking-widest text-gold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

// min 24 × 24 px targets (WCAG 2.2 SC 2.5.8).
const linkClass = "inline-flex min-h-6 min-w-6 items-center text-small text-white/90 underline-offset-4 hover:text-white hover:underline";

export function SiteFooter({ ready = pageReady }: { ready?: Readiness }) {
  const explore = buildNav(ready);
  const cta = ctaFor(ready);
  const year = new Date().getFullYear();

  return (
    <footer data-surface="dark" className="bg-deep-navy text-white">
      <div className="mx-auto w-full max-w-content px-site py-section">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:gap-8">
          <div>
            {/* The interim logo's navy "EXP" is unreadable on navy: show it on a small ivory panel (Q-2.1-1). */}
            <div className="inline-flex rounded-card bg-ivory px-4 py-3">
              <Logo preload={false} />
            </div>
            <p className="mt-5 font-body text-label font-semibold uppercase tracking-widest text-gold">{site.tagline}</p>
            {cta && (
              <Button href={cta.href} arrow className="mt-6">
                {cta.label}
              </Button>
            )}
          </div>
          {explore.length > 0 && (
            <Group title="Explore">
              <ul className="space-y-2">
                {explore.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Group>
          )}
          {ready.serviceDetails && (
            <Group title="Services">
              <ul className="space-y-2">
                {detailServices().map((s) => (
                  <li key={s.slug}>
                    <Link href={serviceHref(s.slug)} className={linkClass}>
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Group>
          )}
          <Group title="Get in Touch">
            <ul className="space-y-2">
              <li>
                <a href={`mailto:${site.contact.email}`} className={linkClass}>
                  {site.contact.email}
                </a>
              </li>
              <li>
                <a href={site.contact.phoneHref} className={linkClass}>
                  {site.contact.phoneDisplay}
                </a>
              </li>
              <li>
                <address className="text-small not-italic text-slate-on-dark">{site.contact.address}</address>
              </li>
            </ul>
          </Group>
          <Group title="Follow Us">
            <ul className="space-y-2">
              {site.social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} className={linkClass}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </Group>
        </div>
        <div className="mt-12 border-t border-white/15 pt-6">
          <p className="text-small text-slate-on-dark">{`© ${year} ${site.legalName}`}</p>
        </div>
      </div>
    </footer>
  );
}
