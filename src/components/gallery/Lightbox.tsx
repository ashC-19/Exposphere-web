"use client";

import Image from "next/image";
import Link from "next/link";
import { type KeyboardEvent, type TouchEvent, useEffect, useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";

export type LightboxImage = {
  id: string;
  /** Absolute image address. */
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  credit?: string;
  project?: { href: string; title: string };
  /** Fictional sample photo (development seed): shown with a "Sample image" badge where samples are shown. */
  placeholder?: boolean;
};

const SWIPE_PX = 50;

/**
 * Lightbox on the native <dialog> (5.5), shared by the Gallery and case studies: large image, caption, credit,
 * "View project", position "4 of 18", previous / next by buttons, arrow keys and swipe (no wrap at the ends), close by
 * button, Escape and backdrop. Focus stays inside and goes back to the thumbnail (the parent's job on close).
 * Only the previous and next images are preloaded. No custom zoom (Q-5.5-1): touch users pinch-zoom.
 */
export function Lightbox({
  images,
  index,
  onClose,
  onNavigate,
  unoptimized,
}: {
  images: LightboxImage[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
  unoptimized?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<number | null>(null);
  const open = index !== null && images[index] !== undefined;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      closeButton.current?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const current = open ? images[index!] : null;
  const hasPrevious = open && index! > 0;
  const hasNext = open && index! < images.length - 1;

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (!open) return;
    if (event.key === "ArrowLeft" && hasPrevious) {
      event.preventDefault();
      onNavigate(index! - 1);
    } else if (event.key === "ArrowRight" && hasNext) {
      event.preventDefault();
      onNavigate(index! + 1);
    } else if (event.key === "Tab") {
      // Keep Tab inside the dialog (the browser's own controls are outside the page).
      const focusable = Array.from(dialog.current!.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function onTouchEnd(event: TouchEvent) {
    if (touchStart.current === null) return;
    const dx = event.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (dx > SWIPE_PX && hasPrevious) onNavigate(index! - 1);
    else if (dx < -SWIPE_PX && hasNext) onNavigate(index! + 1);
  }

  const control =
    "inline-flex size-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

  return (
    <dialog
      ref={dialog}
      aria-label="Image viewer"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // The viewer fills the screen: its own box and the empty layout areas around the image are the backdrop.
        const target = e.target as HTMLElement;
        if (target === dialog.current || target.hasAttribute("data-backdrop")) onClose();
      }}
      onKeyDown={onKeyDown}
      onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-midnight/95 p-0 text-white backdrop:bg-midnight/80 open:flex open:flex-col"
    >
      {current && (
        <>
          <div data-backdrop="" className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <p aria-live="polite" className="text-small font-semibold">
              {index! + 1} of {images.length}
            </p>
            <button ref={closeButton} type="button" aria-label="Close" className={control} onClick={onClose}>
              <X aria-hidden="true" size={22} strokeWidth={1.75} />
            </button>
          </div>
          {/* One set of arrows: beside the image from 640 px, below it on phones (clear of the swipe area). */}
          <div data-backdrop="" className="grid min-h-0 flex-1 grid-cols-2 grid-rows-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 px-2 pb-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:grid-rows-1 sm:gap-x-2 sm:px-6">
            <figure data-backdrop="" className="col-span-2 row-start-1 flex h-full min-h-0 min-w-0 flex-col items-center justify-center gap-3 sm:col-span-1 sm:col-start-2">
              <Image
                key={current.id}
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                sizes="100vw"
                unoptimized={unoptimized}
                className="min-h-0 w-auto max-w-full flex-1 animate-image-in object-contain"
                style={{ maxHeight: "calc(100dvh - 12rem)" }}
              />
              {(current.caption || current.credit || current.project) && (
                <figcaption className="flex max-w-3xl flex-col items-center gap-1 text-center text-small text-ivory">
                  {current.caption && <span>{current.caption}</span>}
                  {current.credit && <span className="text-slate-on-dark">Photo: {current.credit}</span>}
                  {current.project && (
                    <Link
                      href={current.project.href}
                      aria-label={`View project: ${current.project.title}`}
                      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-gold underline underline-offset-4"
                    >
                      View project
                      <ArrowRight aria-hidden="true" size={16} strokeWidth={1.75} />
                    </Link>
                  )}
                </figcaption>
              )}
            </figure>
            <button type="button" aria-label="Previous image" className={`${control} row-start-2 justify-self-end sm:col-start-1 sm:row-start-1`} disabled={!hasPrevious} onClick={() => onNavigate(index! - 1)}>
              <ChevronLeft aria-hidden="true" size={26} strokeWidth={1.75} />
            </button>
            <button type="button" aria-label="Next image" className={`${control} row-start-2 justify-self-start sm:col-start-3 sm:row-start-1`} disabled={!hasNext} onClick={() => onNavigate(index! + 1)}>
              <ChevronRight aria-hidden="true" size={26} strokeWidth={1.75} />
            </button>
          </div>
          {/* Preload only the neighbours. */}
          {[index! - 1, index! + 1]
            .filter((i) => images[i])
            .map((i) => (
              <Image
                key={`preload-${images[i].id}`}
                src={images[i].src}
                alt=""
                aria-hidden="true"
                width={images[i].width}
                height={images[i].height}
                sizes="100vw"
                loading="eager"
                unoptimized={unoptimized}
                className="hidden"
                data-preload=""
              />
            ))}
        </>
      )}
    </dialog>
  );
}
