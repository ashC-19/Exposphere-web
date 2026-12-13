"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { HOME_HEADER_TRANSPARENT, buildNav, ctaFor, isActive, pageReady, type Readiness } from "@/content/navigation";
import { Button } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { ServicesMenu } from "./ServicesMenu";

const SCROLL_THRESHOLD = 80;

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
const scrolledPastTop = () => window.scrollY > SCROLL_THRESHOLD;

type SiteHeaderProps = { ready?: Readiness; transparentOnHome?: boolean };

// Sticky header. Height never changes; only background, text colour and shadow do (no layout shift).
export function SiteHeader({ ready = pageReady, transparentOnHome = HOME_HEADER_TRANSPARENT }: SiteHeaderProps) {
  const pathname = usePathname() ?? "/";
  const items = buildNav(ready);
  const cta = ctaFor(ready);
  const scrolled = useSyncExternalStore(subscribe, scrolledPastTop, () => false);
  const transparent = transparentOnHome && pathname === "/" && !scrolled;

  const linkClass = cx(
    "rounded-control py-2 font-body text-small font-semibold decoration-gold decoration-2 underline-offset-8",
    "hover:underline data-[active=true]:underline aria-[current=page]:underline",
  );

  return (
    <header
      data-state={transparent ? "transparent" : "solid"}
      data-surface={transparent ? "dark" : undefined}
      className={cx(
        "sticky top-0 z-40 transition-[background-color,color,box-shadow] duration-300 ease-brand motion-reduce:transition-none",
        transparent ? "bg-transparent text-white" : "bg-white text-midnight shadow-card",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-content items-center justify-between gap-6 px-site lg:h-18">
        <Logo tone={transparent ? "dark" : "light"} />
        {items.length > 0 && (
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {items.map((item) =>
                item.children ? (
                  <ServicesMenu key={item.href} item={item} active={isActive(pathname, item.href)} pathname={pathname} linkClass={linkClass} />
                ) : (
                  <li key={item.href}>
                    <Link href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>
        )}
        <div className="flex items-center gap-2">
          {cta && (
            // Wrapper hides it below 1024 px (the Button's own display class would override `hidden`).
            <div className="hidden lg:block">
              <Button href={cta.href}>{cta.label}</Button>
            </div>
          )}
          {(items.length > 0 || cta) && <MobileMenu items={items} cta={cta} pathname={pathname} tone={transparent ? "dark" : "light"} />}
        </div>
      </div>
    </header>
  );
}
