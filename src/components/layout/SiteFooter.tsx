import Link from "next/link";
import type { ReactNode } from "react";
import { legalPagesPublished } from "@/content/legal";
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

/** legalLinks: Privacy Policy and Terms of Use, shown once the legal pages are published (with online enquiries, 3.5). */
export function SiteFooter({ ready = pageReady, legalLinks = legalPagesPublished() }: { ready?: Readiness; legalLinks?: boolean }) {
  const explore = buildNav(ready);
  const cta = ctaFor(ready);
  const year = new Date().getFullYear();

  return (
    <footer data-surface="dark" className="bg-deep-navy text-white">
      <div className="mx-auto w-full max-w-content px-site py-section">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:gap-8">
          <div>
            <Logo tone="dark" preload={false} />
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
        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="text-small text-slate-on-dark">{`© ${year} ${site.legalName}`}</p>
          {legalLinks && (
            <ul className="flex gap-6 text-small">
              <li>
                <Link href="/privacy" className={linkClass}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className={linkClass}>
                  Terms of Use
                </Link>
              </li>
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
