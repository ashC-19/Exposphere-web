import { pageReady, serviceHref, type Readiness } from "@/content/navigation";
import { hasDetailPage, services } from "@/content/services";
import { Card } from "@/components/ui";
import { cx } from "@/components/ui/cx";

// Full catalogue from services.ts (no names in page code). Cards link once the detail pages exist (Q-2.5-3).
const layoutClass = {
  page: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", // /services (2.5)
  home: "sm:grid-cols-2 lg:grid-cols-4", // homepage preview (Q-2.2-2)
} as const;

type ServiceGridProps = { ready?: Readiness; headingLevel?: 2 | 3; layout?: keyof typeof layoutClass; className?: string };

export function ServiceGrid({ ready = pageReady, headingLevel = 2, layout = "page", className }: ServiceGridProps) {
  return (
    <ul className={cx("grid gap-card", layoutClass[layout], className)}>
      {services.map((s) => (
        <li key={s.slug}>
          <Card
            title={s.name}
            description={s.tagline}
            image={s.image}
            headingLevel={headingLevel}
            href={ready.serviceDetails && hasDetailPage(s) ? serviceHref(s.slug) : undefined}
            linkLabel="Explore Service"
            compactImageOnMobile={layout === "home"}
          />
        </li>
      ))}
    </ul>
  );
}
