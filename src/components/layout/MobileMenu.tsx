"use client";

import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { NavItem, NavLink } from "@/content/navigation";
import { isActive } from "@/content/navigation";
import { Button } from "@/components/ui";
import { cx } from "@/components/ui/cx";
import { Logo } from "./Logo";

// Full-screen overlay below 1024 px on the native <dialog>: showModal() gives focus containment,
// Escape and an inert background without a library.
export function MobileMenu({ items, cta, pathname, tone }: { items: NavItem[]; cta: NavLink | null; pathname: string; tone: "light" | "dark" }) {
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const dialogId = useId();
  const panelId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => () => void (document.documentElement.style.overflow = ""), []);

  const show = () => {
    dialog.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    setOpen(true);
    closeButton.current?.focus();
  };
  const hide = () => dialog.current?.close();
  const onClosed = () => {
    document.documentElement.style.overflow = "";
    setOpen(false);
    openButton.current?.focus();
  };

  const linkClass = "block rounded-control px-2 py-3 font-heading text-h4 font-semibold";

  return (
    <>
      <button
        ref={openButton}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={show}
        className={cx("inline-flex size-12 items-center justify-center rounded-control lg:hidden", tone === "dark" ? "text-white" : "text-midnight")}
      >
        <Menu aria-hidden="true" size={24} strokeWidth={1.75} />
      </button>
      <dialog
        ref={dialog}
        id={dialogId}
        aria-label="Menu"
        onClose={onClosed}
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 text-midnight backdrop:bg-midnight/60"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 shrink-0 items-center justify-between px-site">
            <Logo onClick={hide} />
            <button
              ref={closeButton}
              type="button"
              aria-label="Close menu"
              onClick={hide}
              className="inline-flex size-12 items-center justify-center rounded-control"
            >
              <X aria-hidden="true" size={24} strokeWidth={1.75} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-site pb-8 pt-4">
            {items.length > 0 && (
              <nav aria-label="Mobile">
                <ul className="divide-y divide-midnight/10">
                  {items.map((item) =>
                    item.children ? (
                      <li key={item.href}>
                        <button
                          type="button"
                          aria-expanded={servicesOpen}
                          aria-controls={panelId}
                          onClick={() => setServicesOpen((o) => !o)}
                          className={cx(linkClass, "flex w-full items-center justify-between text-left")}
                        >
                          {item.label}
                          <ChevronDown aria-hidden="true" size={20} strokeWidth={1.75} className={cx("transition-transform duration-200 motion-reduce:transition-none", servicesOpen && "rotate-180")} />
                        </button>
                        <ul id={panelId} hidden={!servicesOpen} className="pb-3 pl-2">
                          {item.children.map((child) => (
                            <li key={child.href}>
                              <Link
                                href={child.href}
                                aria-current={pathname === child.href ? "page" : undefined}
                                onClick={hide}
                                className="block min-h-11 rounded-control px-2 py-2.5 text-body"
                              >
                                {child.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ) : (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={isActive(pathname, item.href) ? "page" : undefined}
                          onClick={hide}
                          className={cx(linkClass, isActive(pathname, item.href) && "text-gold-dark")}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              </nav>
            )}
            {cta && (
              <Button href={cta.href} arrow onClick={hide} className="mt-8 w-full">
                {cta.label}
              </Button>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
