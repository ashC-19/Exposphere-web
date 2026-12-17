"use client";

import Image from "next/image";
import { useCallback, useRef } from "react";
import { Lightbox, type LightboxImage } from "@/components/gallery/Lightbox";
import { useLightbox } from "@/components/gallery/useLightbox";

/** Case-study gallery (5.4) with the shared lightbox (5.5): the first image large, the rest in a supporting grid. */
export function ProjectGalleryViewer({ images, unoptimized }: { images: LightboxImage[]; unoptimized?: boolean }) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const thumbnail = useCallback((i: number) => buttons.current[i], []);
  const { index, open, navigate, close } = useLightbox(thumbnail);
  const [lead, ...rest] = images;

  const figure = (image: LightboxImage, i: number, wide: boolean) => (
    <figure key={image.id} className="flex flex-col gap-2">
      <button
        ref={(el) => {
          buttons.current[i] = el;
        }}
        type="button"
        aria-haspopup="dialog"
        onClick={() => open(i)}
        className={`group block cursor-zoom-in overflow-hidden bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-midnight ${wide ? "rounded-feature" : "aspect-[4/3] rounded-card"}`}
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={wide ? "(min-width: 1280px) 1200px, 100vw" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"}
          unoptimized={unoptimized}
          className={`${wide ? "max-h-[75vh] w-full" : "h-full w-full"} object-cover transition-transform duration-300 ease-brand group-hover:scale-[1.02]`}
        />
      </button>
      {image.caption && <figcaption className="text-small text-slate-on-light">{image.caption}</figcaption>}
    </figure>
  );

  return (
    <>
      <div className="mt-8 flex flex-col gap-card">
        {figure(lead, 0, true)}
        {rest.length > 0 && <div className="grid gap-card sm:grid-cols-2 lg:grid-cols-3">{rest.map((image, n) => figure(image, n + 1, false))}</div>}
      </div>
      <Lightbox images={images} index={index} onNavigate={navigate} onClose={close} unoptimized={unoptimized} />
    </>
  );
}
