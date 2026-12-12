import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ContentImage } from "@/content/services";
import { cx } from "./cx";
import { PlaceholderBadge } from "./PlaceholderBadge";

type CardProps = {
  title: string;
  description: string;
  image: ContentImage;
  /** When set, the title becomes the card's single link and the whole card is clickable. */
  href?: string;
  linkLabel?: string;
  headingLevel?: 2 | 3;
  className?: string;
};

/** Image-led card (12px radius, light border). One Tab stop when linked. */
export function Card({ title, description, image, href, linkLabel, headingLevel = 3, className }: CardProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article
      className={cx(
        "group relative flex h-full flex-col overflow-hidden rounded-card border border-midnight/10 bg-white",
        href && "transition-shadow duration-200 ease-brand hover:shadow-raised motion-reduce:transition-none",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
        {image.placeholder && <PlaceholderBadge label="Sample image" />}
        <Image
          src={image.src}
          alt={image.alt}
          width={1600}
          height={1200}
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6">
        <Heading className="font-heading text-h4 font-bold text-midnight">
          {href ? (
            <Link href={href} className="after:absolute after:inset-0 after:content-['']">
              {title}
            </Link>
          ) : (
            title
          )}
        </Heading>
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
