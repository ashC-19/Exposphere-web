import Image from "next/image";
import type { ContentImage } from "@/content/services";
import { PlaceholderBadge } from "./PlaceholderBadge";

/**
 * Navy overlay strength behind hero text. At 0.8 over a pure white pixel the text colours below keep ≥ 4.5:1
 * (proved in src/lib/contrast.test.ts). Change both together.
 */
export const HERO_OVERLAY_ALPHA = 0.8;
/** The only text colours allowed over hero photos: white and Warm Ivory. */
export const HERO_TEXT_COLORS = ["#FFFFFF", "#F5F1E9"] as const;

/**
 * Full-bleed photo with a Midnight Navy overlay, placed behind a hero's content (parent must be `relative isolate`).
 * `fade`: from 1024 px the overlay lightens towards the right; it stays ≥ 0.8 across the left 55 %, where body text sits.
 */
export function HeroMedia({ image, fade = false }: { image: ContentImage; fade?: boolean }) {
  return (
    <>
      <Image src={image.src} alt={image.alt} fill preload sizes="100vw" className="-z-20 object-cover" />
      <div
        aria-hidden="true"
        className={
          fade
            ? "absolute inset-0 -z-10 bg-midnight/80 lg:bg-transparent lg:bg-linear-to-r lg:from-midnight/90 lg:via-midnight/80 lg:via-55% lg:to-midnight/50"
            : "absolute inset-0 -z-10 bg-midnight/80"
        }
      />
      {image.placeholder && <PlaceholderBadge label="Sample image" />}
    </>
  );
}
