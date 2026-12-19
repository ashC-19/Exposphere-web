"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState, type MouseEvent } from "react";
import { Heading, PlaceholderBadge } from "@/components/ui";
import { Lightbox, type LightboxImage } from "./Lightbox";
import { useLightbox } from "./useLightbox";

const THUMB_SIZES = "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw";

function setQuery(changes: Record<string, string | null>) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  window.history.replaceState(window.history.state, "", url.pathname + url.search);
}

/**
 * Gallery grid (5.5): an optional highlights collection, an editorial masonry grid (CSS columns, natural proportions,
 * manual order), "Load more" (a link that also works without JavaScript) and the shared lightbox, which records the open
 * image as `?image=<id>` so it can be shared.
 */
export function GalleryBrowser({
  highlights,
  items,
  initialCount,
  initialImage,
  step,
  category,
  highlightsHeading,
}: {
  highlights: LightboxImage[];
  items: LightboxImage[];
  initialCount: number;
  /** Index in [...highlights, ...items] opened from `?image=`, or null. */
  initialImage: number | null;
  step: number;
  /** The selected category, kept in the "Load more" link. */
  category: string | null;
  highlightsHeading: string;
}) {
  const all = [...highlights, ...items];
  const [count, setCount] = useState(initialCount);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const thumbnail = useCallback((i: number) => buttons.current[i], []);
  const lightbox = useLightbox(thumbnail, initialImage);

  const show = (i: number) => {
    // Navigating in the lightbox past the loaded thumbnails loads them, so focus can return to the image.
    const inGrid = i - highlights.length;
    if (inGrid >= count) setCount(Math.min(items.length, Math.ceil((inGrid + 1) / step) * step));
    lightbox.navigate(i);
    setQuery({ image: all[i].id });
  };
  const open = (i: number) => {
    lightbox.open(i);
    setQuery({ image: all[i].id });
  };
  const close = () => {
    lightbox.close();
    setQuery({ image: null });
  };

  const loadMore = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const next = Math.min(items.length, count + step);
    const firstNew = highlights.length + count;
    setCount(next);
    setQuery({ count: String(count + step) });
    requestAnimationFrame(() => buttons.current[firstNew]?.focus());
  };

  const thumb = (image: LightboxImage, i: number) => (
    <li key={image.id} className="mb-card break-inside-avoid">
      <button
        ref={(el) => {
          buttons.current[i] = el;
        }}
        type="button"
        aria-haspopup="dialog"
        onClick={() => open(i)}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-card bg-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-midnight"
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={THUMB_SIZES}
          className="h-auto w-full transition-transform duration-300 ease-brand group-hover:scale-[1.02]"
        />
        {image.placeholder && <PlaceholderBadge label="Sample image" />}
      </button>
    </li>
  );

  const shown = items.slice(0, count);
  return (
    <div className="flex flex-col gap-12">
      {highlights.length > 0 && (
        <div className="flex flex-col gap-6">
          <Heading level={2} size="h3" id="gallery-highlights">
            {highlightsHeading}
          </Heading>
          <ul aria-labelledby="gallery-highlights" className="columns-1 gap-card sm:columns-2">
            {highlights.map((image, i) => thumb(image, i))}
          </ul>
        </div>
      )}
      <ul aria-label="Gallery images" className="columns-1 gap-card sm:columns-2 lg:columns-3">
        {shown.map((image, p) => thumb(image, highlights.length + p))}
      </ul>
      <div className="flex flex-col items-center gap-4">
        <p aria-live="polite" className="text-small text-slate-on-light">
          Showing {highlights.length + shown.length} of {all.length} images
        </p>
        {shown.length < items.length && (
          <Link
            href={`/gallery?${new URLSearchParams({ ...(category ? { category } : {}), count: String(count + step) })}`}
            onClick={loadMore}
            scroll={false}
            className="inline-flex min-h-12 items-center rounded-control border border-midnight px-6 font-semibold text-midnight hover:bg-midnight hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-midnight"
          >
            Load more images
          </Link>
        )}
      </div>
      <Lightbox images={all} index={lightbox.index} onNavigate={show} onClose={close} />
    </div>
  );
}
