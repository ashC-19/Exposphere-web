"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { NavItem } from "@/content/navigation";
import { cx } from "@/components/ui/cx";

// Click-to-open disclosure (never hover-only). Closes on Escape (focus back to the trigger), outside click,
// focus leaving, choosing an item, or a second click.
export function ServicesMenu({ item, active, pathname, linkClass }: { item: NavItem; active: boolean; pathname: string; linkClass: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLLIElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <li
      ref={root}
      className="relative"
      onBlur={(e) => {
        if (open && !root.current?.contains(e.relatedTarget as Node | null) && e.relatedTarget) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        data-active={active}
        onClick={() => setOpen((o) => !o)}
        className={cx(linkClass, "inline-flex items-center gap-1")}
      >
        {item.label}
        <ChevronDown aria-hidden="true" size={16} strokeWidth={1.75} className={cx("transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      {open && (
        <ul id={id} className="absolute left-1/2 top-full mt-3 grid w-[30rem] -translate-x-1/2 grid-cols-2 gap-x-4 gap-y-1 rounded-card border border-midnight/10 bg-white p-4 text-midnight shadow-raised">
          {item.children!.map((child, i) => (
            <li key={child.href} className={i === 0 ? "col-span-2 border-b border-midnight/10 pb-2" : undefined}>
              <Link
                href={child.href}
                aria-current={pathname === child.href ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cx("block rounded-control px-3 py-2 text-small hover:bg-ivory", i === 0 && "font-semibold")}
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
