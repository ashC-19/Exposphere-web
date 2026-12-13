import { Quote } from "lucide-react";
import type { Testimonial } from "@/content/trust";
import { cx } from "@/components/ui/cx";

/** Quote as <figure>/<blockquote>/<figcaption>. No photos, no star ratings (spec 2.8). */
export function TestimonialCard({ testimonial: t }: { testimonial: Testimonial }) {
  return (
    <figure className={cx("flex h-full flex-col rounded-card p-6 lg:p-8", t.featured ? "bg-ivory" : "border border-midnight/10 bg-white")}>
      <Quote aria-hidden="true" size={28} strokeWidth={1.5} className="text-gold-dark" />
      <blockquote className={cx("mt-4 flex-1 text-midnight", t.featured ? "font-heading text-h4 font-semibold" : "text-body-lg")}>
        <p>{t.quote}</p>
      </blockquote>
      <figcaption className="mt-6 text-small">
        <span className="block font-semibold text-midnight">{t.person}</span>
        <span className="text-slate-on-light">
          {t.designation}, {t.organisation}
        </span>
      </figcaption>
    </figure>
  );
}
