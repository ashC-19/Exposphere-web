import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ContentImage } from "@/content/services";
import { cx } from "./cx";
import { PlaceholderBadge } from "./PlaceholderBadge";

type CardProps = {
  title: string;
  /** Small label above the title, e.g. a project's category (5.4). */
  eyebrow?: string;
  description: string;
  image: ContentImage;
  /** When set, the title becomes the card's single link and the whole card is clickable. */
  href?: string;
  linkLabel?: string;
  headingLevel?: 2 | 3;
  /** 16:10 image below 640 px to shorten long card lists (homepage, Q-2.2-2). */
  compactImageOnMobile?: boolean;
  className?: string;
  /** Load the image directly, without the image optimiser (signed preview images, 5.4). */
  unoptimized?: boolean;
  /** Image frame: 4:3 (default) or 16:9 (the homepage Featured Work lead, 5.6). */
  aspect?: "4/3" | "16/9";
  /** Image `sizes` when the card is wider than a grid column. */
  sizes?: string;
};

/** Image-led card (12px radius, light border). One Tab stop when linked. */
export function Card({
  title,
  eyebrow,
  description,
  image,
  href,
  linkLabel,
  headingLevel = 3,
  compactImageOnMobile = false,
  className,
  unoptimized,
  aspect = "4/3",
  sizes = "(min-width: 1280px) 300px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
}: CardProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article
      className={cx(
        "group relative flex h-full flex-col overflow-hidden rounded-card border border-midnight/10 bg-white",
        href && "transition-shadow duration-200 ease-brand hover:shadow-raised motion-reduce:transition-none",
        // The focus ring wraps the whole card (the title link is the single, stretched Tab stop).
        href && "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-3 has-[a:focus-visible]:outline-solid has-[a:focus-visible]:outline-(--focus-ring-color)",
        className,
      )}
    >
      <div
        className={cx(
          "relative overflow-hidden bg-ivory",
          aspect === "16/9" ? "aspect-video" : compactImageOnMobile ? "aspect-[16/10] sm:aspect-[4/3]" : "aspect-[4/3]",
        )}
      >
        {image.placeholder && <PlaceholderBadge label="Sample image" />}
        <Image
          src={image.src}
          alt={image.alt}
          width={1600}
          height={1200}
          unoptimized={unoptimized}
          sizes={sizes}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6">
        <Heading className="font-heading text-h4 font-bold text-midnight">
          {href ? (
            <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
              {title}
            </Link>
          ) : (
            title
          )}
        </Heading>
        {eyebrow && <p className="order-first text-label font-semibold uppercase tracking-wide text-gold-dark">{eyebrow}</p>}
        <p className="text-small text-slate-on-light">{description}</p>
        {href && linkLabel && (
          <span aria-hidden="true" className="mt-auto inline-flex items-center gap-1.5 pt-3 text-small font-semibold text-gold-dark">
            {linkLabel}
            <ArrowRight size={16} strokeWidth={1.75} className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </span>
        )}
      </div>
    </article>
  );
}
