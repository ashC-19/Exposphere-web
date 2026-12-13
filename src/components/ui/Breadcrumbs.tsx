import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cx } from "./cx";

type Crumb = { label: string; href?: string };

/** Breadcrumb trail; the last item is the current page (text, aria-current). Reused for Phase 5 case studies. */
export function Breadcrumbs({ items, tone = "light", className }: { items: Crumb[]; tone?: "light" | "dark"; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cx("text-small", className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1.5">
              {last || !item.href ? (
                <span aria-current={last ? "page" : undefined} className={cx("font-semibold", tone === "dark" ? "text-white" : "text-midnight")}>
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className={cx("inline-flex min-h-6 items-center underline-offset-4 hover:underline", tone === "dark" ? "text-slate-on-dark" : "text-slate-on-light")}>
                  {item.label}
                </Link>
              )}
              {!last && <ChevronRight aria-hidden="true" size={14} strokeWidth={1.75} className={tone === "dark" ? "text-slate-on-dark" : "text-slate-on-light"} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
